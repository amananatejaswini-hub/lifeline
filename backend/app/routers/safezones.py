from typing import Optional
from fastapi import APIRouter, Query

from app.core.database import get_db
from app.core.deps import serialize_doc
from app.services.matching_service import haversine_km

router = APIRouter(tags=["Module 2: Smart Safe-Zone Finder"])


@router.get("/safe-locations")
async def list_safe_locations(
    facility_type: Optional[str] = Query(default=None),
    verified_only: bool = Query(default=False),
    lat: float = Query(default=17.7245),
    lng: float = Query(default=83.3068),
):
    """Return facilities with distance and strict verified-only safe flags."""
    db = get_db()
    query = {}
    if facility_type and facility_type != "all":
        query["facility_type"] = facility_type
    if verified_only:
        query["verification_status"] = "verified"

    docs = await db.safe_locations.find(query).to_list(200)
    items = []
    for d in docs:
        item = serialize_doc(d)
        coords = (item.get("geo") or {}).get("coordinates") or [lng, lat]
        item["distance_km"] = haversine_km(lat, lng, coords[1], coords[0])
        # Safety invariant: never flag unverified entries as safe
        item["is_verified_safe"] = item.get("verification_status") == "verified"
        if not item["is_verified_safe"]:
            item["verified_evacuation_route"] = None
        items.append(item)

    items.sort(key=lambda x: x["distance_km"])
    return items


@router.get("/hazards/active")
async def active_hazards():
    db = get_db()
    docs = await db.emergency_alerts.find(
        {"verification_status": "verified", "alert_type": {"$in": ["hazard_warning", "road_closure", "affected_area"]}}
    ).sort("last_updated_at", -1).to_list(100)
    return [serialize_doc(d) for d in docs]
