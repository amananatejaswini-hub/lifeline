from datetime import datetime, timezone
from typing import Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.database import get_db
from app.core.deps import get_current_user, require_roles, serialize_doc
from app.schemas.models import ResourceCreate, ResourceRequestCreate, ResourceStockUpdate
from app.services.matching_service import rank_matching_resources
from app.services.notification_service import create_notification

router = APIRouter(tags=["Module 3: Emergency Resource Management"])

URGENCY_SORT = {"critical": 4, "high": 3, "medium": 2, "low": 1}


@router.get("/resources")
async def list_resources(
    category: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
):
    db = get_db()
    query = {}
    if category and category != "all":
        query["category"] = category
    if status_filter and status_filter != "all":
        query["status"] = status_filter
    docs = await db.resources.find(query).to_list(200)
    return [serialize_doc(d) for d in docs]


@router.post("/resources", status_code=status.HTTP_201_CREATED)
async def create_resource(
    payload: ResourceCreate,
    user=Depends(require_roles("organisation", "admin")),
):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "organisation_id": user["id"],
        "provider_name": user.get("organisation_name") or user.get("full_name"),
        "category": payload.category,
        "name": payload.name,
        "area": payload.area,
        "status": payload.status,
        "quantity": payload.quantity,
        "unit": payload.unit,
        "contact": payload.contact,
        "geo": {"type": "Point", "coordinates": [payload.lng, payload.lat]},
        "source_name": user.get("organisation_name") or "Verified Organisation Portal",
        "is_sample_data": False,
        "last_updated_at": now,
        "created_at": now,
    }
    res = await db.resources.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.patch("/resources/{resource_id}")
async def update_resource_stock(
    resource_id: str,
    payload: ResourceStockUpdate,
    user=Depends(require_roles("organisation", "admin")),
):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    await db.resources.update_one(
        {"_id": ObjectId(resource_id)},
        {"$set": {"quantity": payload.quantity, "status": payload.status, "last_updated_at": now}},
    )
    updated = await db.resources.find_one({"_id": ObjectId(resource_id)})
    if not updated:
        raise HTTPException(status_code=404, detail="Resource not found.")
    return serialize_doc(updated)


@router.post("/resource-requests", status_code=status.HTTP_201_CREATED)
async def submit_resource_request(
    payload: ResourceRequestCreate,
    user=Depends(get_current_user),
):
    db = get_db()
    fp = f"{payload.category}|{payload.general_area.strip().lower()}|{user['id']}"
    dup = await db.resource_requests.find_one(
        {"dedup_fingerprint": fp, "status": {"$in": ["submitted", "matched"]}}
    )
    if dup:
        raise HTTPException(
            status_code=409,
            detail=f"Duplicate active request already exists ({str(dup['_id'])}).",
        )

    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "requester_user_id": user["id"],
        "category": payload.category,
        "quantity": payload.quantity,
        "unit": payload.unit,
        "urgency": payload.urgency,
        "general_area": payload.general_area,
        "private_address": payload.private_address,
        "notes": payload.notes,
        "status": "submitted",
        "matched_resource_id": None,
        "dedup_fingerprint": fp,
        "created_at": now,
        "updated_at": now,
    }
    res = await db.resource_requests.insert_one(doc)
    req_id = str(res.inserted_id)

    await create_notification(
        user_id=user["id"],
        notif_type="request_update",
        title="Resource Request Received",
        message=f"Your {payload.category} request ({payload.quantity} {payload.unit}) is now in the priority queue.",
        related_entity_type="resource_request",
        related_entity_id=req_id,
    )

    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.get("/resource-requests/my")
async def my_resource_requests(user=Depends(get_current_user)):
    db = get_db()
    docs = await db.resource_requests.find({"requester_user_id": user["id"]}).sort("created_at", -1).to_list(100)
    return [serialize_doc(d) for d in docs]


@router.post("/resource-requests/{request_id}/match")
async def match_request(
    request_id: str,
    user=Depends(require_roles("organisation", "admin")),
):
    db = get_db()
    req = await db.resource_requests.find_one({"_id": ObjectId(request_id)})
    if not req:
        raise HTTPException(status_code=404, detail="Request not found.")

    candidates = await db.resources.find({"category": req["category"], "status": {"$ne": "unavailable"}}).to_list(100)
    ranked = rank_matching_resources([serialize_doc(c) for c in candidates], float(req["quantity"]))
    if not ranked:
        raise HTTPException(status_code=404, detail="No available or limited providers for this category.")

    best = ranked[0]
    await db.resource_requests.update_one(
        {"_id": ObjectId(request_id)},
        {
            "$set": {
                "status": "matched",
                "matched_resource_id": best["id"],
                "matched_resource_name": best["name"],
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )

    await create_notification(
        user_id=req["requester_user_id"],
        notif_type="request_update",
        title="Resource Request Matched",
        message=f"Matched with {best['name']} ({best['distance_km']} km away).",
        related_entity_type="resource_request",
        related_entity_id=request_id,
    )
    return {"request_id": request_id, "matched_provider": best, "alternatives": ranked[1:3]}
