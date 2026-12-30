from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.core.database import get_db
from app.core.deps import require_roles, serialize_doc
from app.schemas.models import AlertCreate, VerificationDecision

router = APIRouter(prefix="/admin", tags=["Administrator"])

ALLOWED_ENTITIES = {
    "volunteer": "volunteers",
    "organisation": "organisations",
    "safe_location": "safe_locations",
    "recovery_report": "recovery_reports",
}


@router.get("/overview")
async def admin_overview(_admin=Depends(require_roles("admin"))):
    db = get_db()
    return {
        "users": await db.users.count_documents({}),
        "pending_volunteers": await db.volunteers.count_documents({"verification_status": "pending"}),
        "pending_organisations": await db.organisations.count_documents({"verification_status": "pending"}),
        "unverified_locations": await db.safe_locations.count_documents({"verification_status": {"$ne": "verified"}}),
        "open_resource_requests": await db.resource_requests.count_documents({"status": "submitted"}),
        "active_alerts": await db.emergency_alerts.count_documents({"verification_status": "verified"}),
        "pending_recovery_reports": await db.recovery_reports.count_documents({"verification_status": "submitted"}),
    }


@router.get("/pending")
async def list_pending_queues(_admin=Depends(require_roles("admin"))):
    db = get_db()
    return {
        "volunteers": [serialize_doc(d) for d in await db.volunteers.find({"verification_status": "pending"}).to_list(100)],
        "organisations": [serialize_doc(d) for d in await db.organisations.find({"verification_status": "pending"}).to_list(100)],
        "safe_locations": [serialize_doc(d) for d in await db.safe_locations.find({"verification_status": {"$ne": "verified"}}).to_list(100)],
        "recovery_reports": [serialize_doc(d) for d in await db.recovery_reports.find({"verification_status": "submitted"}).to_list(100)],
    }


@router.patch("/verifications/{entity}/{entity_id}")
async def decide_verification(
    entity: str,
    entity_id: str,
    payload: VerificationDecision,
    admin=Depends(require_roles("admin")),
):
    collection_name = ALLOWED_ENTITIES.get(entity)
    if not collection_name:
        raise HTTPException(status_code=400, detail=f"Unsupported entity. Use: {', '.join(ALLOWED_ENTITIES.keys())}")
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    res = await db[collection_name].update_one(
        {"_id": ObjectId(entity_id)},
        {
            "$set": {
                "verification_status": payload.status,
                "verified_by": admin["id"],
                "verified_at": now,
                "verification_note": payload.note,
            }
        },
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Record not found.")
    return {"ok": True, "entity": entity, "id": entity_id, "status": payload.status}


@router.post("/alerts", status_code=201)
async def publish_alert(payload: AlertCreate, admin=Depends(require_roles("admin"))):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = payload.model_dump()
    doc.update(
        {
            "verification_status": "verified",
            "published_by": admin["id"],
            "is_sample_data": False,
            "last_updated_at": now,
        }
    )
    res = await db.emergency_alerts.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)
