from typing import Optional
from fastapi import APIRouter, HTTPException, Query

from app.core.database import get_db
from app.core.deps import serialize_doc

router = APIRouter(prefix="/emergencies", tags=["Module 1: Emergency Intelligence"])


@router.get("/categories")
async def list_categories():
    db = get_db()
    docs = await db.emergency_categories.find({"is_active": True}).sort("display_order", 1).to_list(50)
    return [serialize_doc(d) for d in docs]


@router.get("/guides")
async def list_guides(
    risk: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
):
    db = get_db()
    query = {}
    if risk:
        query["risk_level"] = risk
    docs = await db.emergency_guides.find(query).to_list(100)
    results = [serialize_doc(d) for d in docs]
    if q:
        ql = q.lower()
        results = [r for r in results if ql in str(r.get("title", {})).lower() or ql in str(r.get("slug", "")).lower()]
    return results


@router.get("/guides/{slug}")
async def get_guide(slug: str):
    db = get_db()
    doc = await db.emergency_guides.find_one({"slug": slug})
    if not doc:
        raise HTTPException(status_code=404, detail="Emergency guide not found.")
    return serialize_doc(doc)


@router.get("/alerts")
async def list_verified_alerts():
    db = get_db()
    docs = await db.emergency_alerts.find({"verification_status": "verified"}).sort("last_updated_at", -1).to_list(50)
    return [serialize_doc(d) for d in docs]
