from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.database import get_db
from app.core.deps import get_current_user, serialize_doc
from app.core.security import create_access_token, hash_password, verify_password
from app.schemas.models import LoginRequest, ProfileUpdateRequest, RegisterRequest
from app.services.notification_service import create_notification

router = APIRouter(prefix="/auth", tags=["Authentication & Profile"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest):
    db = get_db()
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Email is already registered.")

    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "full_name": payload.full_name.strip(),
        "email": email,
        "phone": payload.phone.strip(),
        "password_hash": hash_password(payload.password),
        "role": payload.role,
        "preferred_lang": payload.preferred_lang,
        "city": payload.city.strip(),
        "district": payload.district.strip() or payload.city.strip(),
        "state": payload.state.strip(),
        "privacy_mask_address": True,
        "notify_alerts": True,
        "notify_requests": True,
        "notify_email": False,
        "verification_status": "verified" if payload.role == "general_user" else "pending",
        "skills": payload.skills.strip(),
        "organisation_name": payload.organisation_name.strip(),
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }
    res = await db.users.insert_one(doc)
    user_id = str(res.inserted_id)

    await create_notification(
        user_id=user_id,
        notif_type="verification",
        title="Welcome to LIFELINE",
        message=(
            "Your account is active."
            if doc["verification_status"] == "verified"
            else "Your account is pending administrator verification before field assignment or publishing resources."
        ),
    )

    doc["_id"] = res.inserted_id
    token = create_access_token(user_id, doc["role"])
    return {"access_token": token, "token_type": "bearer", "user": serialize_doc(doc)}


@router.post("/login")
async def login(payload: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": payload.email.lower(), "is_active": True})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token(str(user["_id"]), user["role"])
    return {"access_token": token, "token_type": "bearer", "user": serialize_doc(user)}


@router.get("/me")
async def me(user=Depends(get_current_user)):
    return user


@router.patch("/me")
async def update_me(payload: ProfileUpdateRequest, user=Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_none=True).items()}
    if not updates:
        return user
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.users.update_one({"_id": ObjectId(user["id"])}, {"$set": updates})
    updated = await db.users.find_one({"_id": ObjectId(user["id"])})
    return serialize_doc(updated)
