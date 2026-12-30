from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.database import get_db
from app.core.deps import get_current_user, get_optional_user, require_roles, serialize_doc
from app.schemas.models import (
    AssistanceRequestCreate,
    AssignmentCreate,
    AssignmentStatusUpdate,
    OrganisationRegisterRequest,
    VolunteerRegisterRequest,
)
from app.services.notification_service import create_notification

router = APIRouter(tags=["Module 4: Community Assistance Network"])


@router.get("/organisations")
async def list_organisations(user=Depends(get_optional_user)):
    db = get_db()
    docs = await db.organisations.find({}).to_list(200)
    is_admin = bool(user and user.get("role") == "admin")
    out = []
    for d in docs:
        item = serialize_doc(d)
        if item.get("verification_status") != "verified" and not is_admin:
            item["contact_phone"] = "Hidden until verified"
        out.append(item)
    return out


@router.post("/organisations/register", status_code=status.HTTP_201_CREATED)
async def register_organisation(
    payload: OrganisationRegisterRequest,
    user=Depends(get_current_user),
):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "owner_user_id": user["id"],
        "name": payload.name,
        "org_type": payload.org_type,
        "contact_phone": payload.contact_phone,
        "service_areas": payload.service_areas,
        "capabilities": payload.capabilities,
        "verification_status": "pending",
        "is_sample_data": False,
        "created_at": now,
        "updated_at": now,
    }
    res = await db.organisations.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.post("/volunteers/register", status_code=status.HTTP_201_CREATED)
async def register_volunteer(payload: VolunteerRegisterRequest):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "name": payload.name,
        "phone": payload.phone,
        "email": payload.email.lower(),
        "location": payload.location,
        "categories": payload.categories,
        "skills": payload.skills,
        "availability": payload.availability,
        "verification_status": "pending",
        "completed_tasks_count": 0,
        "created_at": now,
        "updated_at": now,
    }
    res = await db.volunteers.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.get("/volunteers")
async def list_volunteers(user=Depends(get_optional_user)):
    db = get_db()
    docs = await db.volunteers.find({}).to_list(200)
    is_privileged = bool(user and user.get("role") in ("organisation", "admin"))
    out = []
    for d in docs:
        item = serialize_doc(d)
        if not is_privileged:
            phone = str(item.get("phone", ""))
            item["phone"] = "******" + phone[-4:] if len(phone) >= 4 else "Protected"
            item.pop("email", None)
        out.append(item)
    return out


@router.post("/assistance-requests", status_code=status.HTTP_201_CREATED)
async def create_assistance_request(
    payload: AssistanceRequestCreate,
    user=Depends(get_current_user),
):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "requester_user_id": user["id"],
        "kind": payload.kind,
        "category": payload.category,
        "description": payload.description,
        "general_area": payload.general_area,
        "private_address": payload.private_address,
        "private_phone": payload.private_phone or user.get("phone", ""),
        "urgency": payload.urgency,
        "routed_org_id": payload.routed_org_id,
        "status": "submitted",
        "created_at": now,
        "updated_at": now,
    }
    res = await db.assistance_requests.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.get("/assistance-requests")
async def list_assistance_requests(user=Depends(get_optional_user)):
    """Mask private household details from unverified or public users."""
    db = get_db()
    docs = await db.assistance_requests.find({}).sort("created_at", -1).to_list(200)
    is_authorised = bool(
        user and user.get("role") in ("organisation", "admin")
    )
    out = []
    for d in docs:
        item = serialize_doc(d)
        if not is_authorised:
            item.pop("private_address", None)
            item.pop("private_phone", None)
            item["contact_display"] = "Hidden (verified coordinators only)"
        out.append(item)
    return out


@router.post("/assignments", status_code=status.HTTP_201_CREATED)
async def assign_volunteer(
    payload: AssignmentCreate,
    user=Depends(require_roles("organisation", "admin")),
):
    db = get_db()
    vol = await db.volunteers.find_one({"_id": ObjectId(payload.volunteer_id)})
    if not vol:
        raise HTTPException(status_code=404, detail="Volunteer not found.")
    if vol.get("verification_status") != "verified":
        raise HTTPException(
            status_code=400,
            detail="Safety rule: Unverified volunteers cannot be assigned to assistance requests.",
        )

    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "assistance_request_id": payload.assistance_request_id,
        "volunteer_id": payload.volunteer_id,
        "coordinator_user_id": user["id"],
        "status": "assigned",
        "progress_notes": [{"note": "Assigned by authorised coordinator.", "at": now}],
        "assigned_at": now,
        "completed_at": None,
    }
    res = await db.volunteer_assignments.insert_one(doc)
    await db.assistance_requests.update_one(
        {"_id": ObjectId(payload.assistance_request_id)},
        {"$set": {"status": "assigned", "updated_at": now}},
    )
    if vol.get("user_id"):
        await create_notification(
            user_id=str(vol["user_id"]),
            notif_type="assignment",
            title="New Authorised Assignment",
            message="You have been assigned to an assistance request.",
            related_entity_type="assignment",
            related_entity_id=str(res.inserted_id),
        )
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.patch("/assignments/{assignment_id}")
async def update_assignment(
    assignment_id: str,
    payload: AssignmentStatusUpdate,
    user=Depends(require_roles("volunteer", "organisation", "admin")),
):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    updates = {"status": payload.status}
    if payload.status == "completed":
        updates["completed_at"] = now
    await db.volunteer_assignments.update_one(
        {"_id": ObjectId(assignment_id)},
        {
            "$set": updates,
            "$push": {"progress_notes": {"note": payload.note or f"Status: {payload.status}", "at": now}},
        },
    )
    updated = await db.volunteer_assignments.find_one({"_id": ObjectId(assignment_id)})
    if not updated:
        raise HTTPException(status_code=404, detail="Assignment not found.")
    return serialize_doc(updated)
