from datetime import datetime, timezone
import os
from pathlib import Path
from typing import List
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import get_current_user, serialize_doc
from app.schemas.models import RecoveryRequestCreate
from app.services.notification_service import create_notification

router = APIRouter(prefix="/recovery", tags=["Module 5: Recovery Management"])

ALLOWED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


@router.post("/reports", status_code=status.HTTP_201_CREATED)
async def submit_damage_report(
    damage_type: str = Form(...),
    severity: str = Form("moderate"),
    incident_date: str = Form(...),
    location_label: str = Form(...),
    description: str = Form(...),
    photos: List[UploadFile] = File(default=[]),
    user=Depends(get_current_user),
):
    settings = get_settings()
    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)

    saved_urls = []
    for photo in photos[:3]:
        ext = Path(photo.filename or "").suffix.lower()
        if ext not in ALLOWED_EXTS:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}. Use JPG, PNG, or WEBP.")
        fname = f"{uuid.uuid4().hex}{ext}"
        dest = upload_dir / fname
        data = await photo.read()
        if len(data) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Each photo must be 5 MB or smaller.")
        with open(dest, "wb") as f:
            f.write(data)
        saved_urls.append(f"/uploads/{fname}")

    now = datetime.now(timezone.utc).isoformat()
    db = get_db()
    doc = {
        "reporter_user_id": user["id"],
        "damage_type": damage_type,
        "severity": severity,
        "incident_date": incident_date,
        "location_label": location_label,
        "description": description,
        "photo_urls": saved_urls,
        "verification_status": "submitted",
        "created_at": now,
        "updated_at": now,
    }
    res = await db.recovery_reports.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.get("/reports")
async def list_my_reports(user=Depends(get_current_user)):
    db = get_db()
    query = {} if user["role"] == "admin" else {"reporter_user_id": user["id"]}
    docs = await db.recovery_reports.find(query).sort("created_at", -1).to_list(100)
    return [serialize_doc(d) for d in docs]


@router.post("/requests", status_code=status.HTTP_201_CREATED)
async def create_recovery_request(
    payload: RecoveryRequestCreate,
    user=Depends(get_current_user),
):
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    st = "pending_documents" if payload.pending_requirements else "submitted"
    doc = {
        "user_id": user["id"],
        "support_type": payload.support_type,
        "scheme_name": payload.scheme_name,
        "linked_report_id": payload.linked_report_id,
        "submitted_documents": payload.submitted_documents,
        "pending_requirements": payload.pending_requirements,
        "status": st,
        "status_history": [{"status": st, "remark": "Application submitted.", "updated_at": now}],
        "created_at": now,
        "updated_at": now,
    }
    res = await db.recovery_requests.insert_one(doc)

    await create_notification(
        user_id=user["id"],
        notif_type="recovery_update",
        title="Recovery Application Logged",
        message=f"Application for {payload.scheme_name} created with status: {st.replace('_', ' ')}.",
        related_entity_type="recovery_request",
        related_entity_id=str(res.inserted_id),
    )

    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.get("/requests")
async def list_my_recovery_requests(user=Depends(get_current_user)):
    db = get_db()
    query = {} if user["role"] == "admin" else {"user_id": user["id"]}
    docs = await db.recovery_requests.find(query).sort("created_at", -1).to_list(100)
    return [serialize_doc(d) for d in docs]
