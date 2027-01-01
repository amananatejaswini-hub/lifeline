from datetime import datetime, timezone
from typing import List, Literal, Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

from app.core.database import get_db
from app.core.deps import get_current_user, require_roles, serialize_doc

router = APIRouter(prefix="/women-safety", tags=["Women Safety & Offline Journey"])


class EmergencyContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=7, max_length=24)
    relation: str = "Family"
    is_primary: bool = False


class JourneyCreate(BaseModel):
    origin_label: str = Field(..., min_length=2)
    destination_label: str = Field(..., min_length=2)
    expected_arrival_at: str
    grace_minutes: int = Field(default=15, ge=5, le=60)
    shared_contact_ids: List[str] = Field(default_factory=list)
    consent_confirmed: bool = Field(...)


class JourneyLocationPing(BaseModel):
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    battery_pct: int = Field(..., ge=0, le=100)
    gps_available: bool = True
    internet_available: bool = True
    cellular_available: bool = True
    recorded_at: Optional[str] = None


class RiskZoneCreate(BaseModel):
    title: str = Field(..., min_length=3)
    area_label: str = Field(..., min_length=3)
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    radius_m: int = Field(default=350, ge=50, le=5000)
    risk_level: Literal["low", "moderate", "high", "critical"]
    verified_reason: str = Field(..., min_length=8)
    alternative_route: str = ""
    source_name: str = Field(..., min_length=3)


class SafetyReportCreate(BaseModel):
    area_label: str = Field(..., min_length=3)
    suggested_risk_level: Literal["low", "moderate", "high", "critical"] = "moderate"
    description: str = Field(..., min_length=10)


class SafetyReportDecision(BaseModel):
    status: Literal["verified", "rejected"]
    admin_note: str = ""


class OfflineSyncBatch(BaseModel):
    items: List[JourneyLocationPing] = Field(default_factory=list)


# ---------- Emergency Contacts (User-Scoped) ----------
@router.get("/contacts")
async def list_contacts(user=Depends(get_current_user)):
    db = get_db()
    docs = await db.emergency_contacts.find({"user_id": user["id"]}).to_list(50)
    return [serialize_doc(d) for d in docs]


@router.post("/contacts", status_code=status.HTTP_201_CREATED)
async def add_contact(payload: EmergencyContactCreate, user=Depends(get_current_user)):
    db = get_db()
    doc = payload.model_dump()
    doc.update({"user_id": user["id"], "created_at": datetime.now(timezone.utc).isoformat()})
    res = await db.emergency_contacts.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: str, user=Depends(get_current_user)):
    db = get_db()
    res = await db.emergency_contacts.delete_one({"_id": ObjectId(contact_id), "user_id": user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Emergency contact not found.")
    return {"ok": True}


# ---------- Safe Journey Monitoring (Explicit Consent Required) ----------
@router.post("/journeys", status_code=status.HTTP_201_CREATED)
async def start_journey(payload: JourneyCreate, user=Depends(get_current_user)):
    if not payload.consent_confirmed:
        raise HTTPException(status_code=400, detail="Explicit location-sharing consent is required.")
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "user_id": user["id"],
        "origin_label": payload.origin_label,
        "destination_label": payload.destination_label,
        "expected_arrival_at": payload.expected_arrival_at,
        "grace_minutes": payload.grace_minutes,
        "shared_contact_ids": payload.shared_contact_ids,
        "consent_given_at": now,
        "status": "active",
        "alerts_sent_count": 0,
        "created_at": now,
        "ended_at": None,
    }
    res = await db.journey_sessions.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.post("/journeys/{journey_id}/locations")
async def push_journey_location(journey_id: str, payload: JourneyLocationPing, user=Depends(get_current_user)):
    db = get_db()
    journey = await db.journey_sessions.find_one({"_id": ObjectId(journey_id), "user_id": user["id"]})
    if not journey:
        raise HTTPException(status_code=404, detail="Journey not found.")
    now = datetime.now(timezone.utc).isoformat()
    loc_doc = {
        "journey_id": journey_id,
        "user_id": user["id"],
        "geo": {"type": "Point", "coordinates": [payload.lng, payload.lat]},
        "battery_pct": payload.battery_pct,
        "gps_available": payload.gps_available,
        "internet_available": payload.internet_available,
        "cellular_available": payload.cellular_available,
        "recorded_at": payload.recorded_at or now,
        "synced_at": now,
    }
    await db.journey_locations.insert_one(loc_doc)
    await db.journey_sessions.update_one(
        {"_id": ObjectId(journey_id)},
        {"$set": {"last_battery_pct": payload.battery_pct, "last_location": loc_doc["geo"], "updated_at": now}},
    )
    return {"ok": True, "synced_at": now}


@router.post("/journeys/{journey_id}/arrive")
async def confirm_arrival(journey_id: str, user=Depends(get_current_user)):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    res = await db.journey_sessions.update_one(
        {"_id": ObjectId(journey_id), "user_id": user["id"]},
        {"$set": {"status": "arrived", "ended_at": now}},
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Journey not found.")
    await db.journey_history.insert_one(
        {"user_id": user["id"], "journey_id": journey_id, "outcome": "safe_arrival", "completed_at": now}
    )
    return {"ok": True, "status": "arrived"}


@router.post("/journeys/{journey_id}/cancel")
async def cancel_journey(journey_id: str, user=Depends(get_current_user)):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    res = await db.journey_sessions.update_one(
        {"_id": ObjectId(journey_id), "user_id": user["id"]},
        {"$set": {"status": "cancelled", "ended_at": now}},
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Journey not found.")
    return {"ok": True, "status": "cancelled"}


# ---------- High-Risk Zones & Community Reports ----------
@router.get("/risk-zones")
async def list_risk_zones(verified_only: bool = Query(default=True)):
    db = get_db()
    query = {"verification_status": "verified"} if verified_only else {}
    docs = await db.risk_zones.find(query).to_list(200)
    return [serialize_doc(d) for d in docs]


@router.post("/risk-zones", status_code=status.HTTP_201_CREATED)
async def create_risk_zone(payload: RiskZoneCreate, admin=Depends(require_roles("admin"))):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "title": payload.title,
        "area_label": payload.area_label,
        "geo": {"type": "Point", "coordinates": [payload.lng, payload.lat]},
        "radius_m": payload.radius_m,
        "risk_level": payload.risk_level,
        "verified_reason": payload.verified_reason,
        "alternative_route": payload.alternative_route,
        "source_name": payload.source_name,
        "verification_status": "verified",
        "verified_date": now[:10],
        "updated_by": admin["id"],
    }
    res = await db.risk_zones.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.post("/safety-reports", status_code=status.HTTP_201_CREATED)
async def submit_safety_report(payload: SafetyReportCreate, user=Depends(get_current_user)):
    db = get_db()
    doc = {
        "reporter_user_id": user["id"],
        "area_label": payload.area_label,
        "suggested_risk_level": payload.suggested_risk_level,
        "description": payload.description,
        "verification_status": "pending",
        "admin_note": "",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    res = await db.safety_reports.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.post("/offline-sync")
async def sync_offline_queue(payload: OfflineSyncBatch, user=Depends(get_current_user)):
    """Accepts queued offline locations preserved during no-internet periods."""
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    for item in payload.items[:50]:
        await db.journey_locations.insert_one(
            {
                "user_id": user["id"],
                "geo": {"type": "Point", "coordinates": [item.lng, item.lat]},
                "battery_pct": item.battery_pct,
                "gps_available": item.gps_available,
                "internet_available": False,
                "cellular_available": item.cellular_available,
                "recorded_at": item.recorded_at or now,
                "synced_at": now,
            }
        )
    return {"ok": True, "synced_count": min(len(payload.items), 50)}


# ---------- Privacy-Preserving Admin Review & Anonymous Aggregate Stats ----------
@router.get("/admin/safety-reports")
async def admin_list_reports(_admin=Depends(require_roles("admin"))):
    db = get_db()
    docs = await db.safety_reports.find({}).sort("created_at", -1).to_list(200)
    out = []
    for d in docs:
        item = serialize_doc(d)
        item.pop("reporter_user_id", None)  # Protect reporter identity
        out.append(item)
    return out


@router.patch("/admin/safety-reports/{report_id}")
async def admin_review_report(report_id: str, payload: SafetyReportDecision, _admin=Depends(require_roles("admin"))):
    db = get_db()
    res = await db.safety_reports.update_one(
        {"_id": ObjectId(report_id)},
        {
            "$set": {
                "verification_status": payload.status,
                "admin_note": payload.admin_note,
                "reviewed_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Safety report not found.")
    return {"ok": True, "id": report_id, "status": payload.status}


@router.get("/admin/stats")
async def admin_anonymous_stats(_admin=Depends(require_roles("admin"))):
    """Anonymous aggregate counts only — NEVER exposes individual live locations."""
    db = get_db()
    return {
        "privacy_policy": "Individual live user locations are restricted and never exposed in admin views.",
        "active_journeys": await db.journey_sessions.count_documents({"status": "active"}),
        "safe_arrivals": await db.journey_history.count_documents({"outcome": "safe_arrival"}),
        "verified_risk_zones": await db.risk_zones.count_documents({"verification_status": "verified"}),
        "pending_safety_reports": await db.safety_reports.count_documents({"verification_status": "pending"}),
    }
