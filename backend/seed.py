"""
Idempotent MongoDB Atlas seed script for LIFELINE (all 14 collections).

Run from backend/:
    python seed.py
"""

import asyncio
from datetime import datetime, timezone

from app.core.database import close_client, ensure_indexes, get_db
from app.core.security import hash_password


async def seed() -> None:
    await ensure_indexes()
    db = get_db()
    now = datetime.now(timezone.utc).isoformat()
    demo_pw = hash_password("Demo@1234")

    # 1. Users (includes general_user, volunteer, organisation, admin)
    users_seed = [
        {
            "full_name": "Ananya Rao",
            "email": "user@lifeline.demo",
            "phone": "98480 00101",
            "password_hash": demo_pw,
            "role": "general_user",
            "preferred_lang": "en",
            "city": "Visakhapatnam",
            "district": "Visakhapatnam",
            "state": "Andhra Pradesh",
            "privacy_mask_address": True,
            "notify_alerts": True,
            "notify_requests": True,
            "notify_email": False,
            "verification_status": "verified",
            "is_active": True,
            "is_sample_data": True,
            "created_at": now,
            "updated_at": now,
        },
        {
            "full_name": "Karthik Reddy",
            "email": "volunteer@lifeline.demo",
            "phone": "98480 00202",
            "password_hash": demo_pw,
            "role": "volunteer",
            "preferred_lang": "te",
            "city": "Visakhapatnam",
            "district": "Visakhapatnam",
            "state": "Andhra Pradesh",
            "privacy_mask_address": True,
            "notify_alerts": True,
            "notify_requests": True,
            "notify_email": True,
            "verification_status": "verified",
            "skills": "First Aid, Food Distribution, Shelter Management",
            "is_active": True,
            "is_sample_data": True,
            "created_at": now,
            "updated_at": now,
        },
        {
            "full_name": "Seva Relief Trust",
            "email": "org@lifeline.demo",
            "phone": "0891-2740312",
            "password_hash": demo_pw,
            "role": "organisation",
            "preferred_lang": "en",
            "city": "Visakhapatnam",
            "district": "Visakhapatnam",
            "state": "Andhra Pradesh",
            "organisation_name": "Seva Relief Trust (Sample NGO)",
            "privacy_mask_address": False,
            "notify_alerts": True,
            "notify_requests": True,
            "notify_email": True,
            "verification_status": "verified",
            "is_active": True,
            "is_sample_data": True,
            "created_at": now,
            "updated_at": now,
        },
        {
            "full_name": "LIFELINE Admin",
            "email": "admin@lifeline.demo",
            "phone": "0891-2550001",
            "password_hash": demo_pw,
            "role": "admin",
            "preferred_lang": "en",
            "city": "Visakhapatnam",
            "district": "Visakhapatnam",
            "state": "Andhra Pradesh",
            "privacy_mask_address": True,
            "notify_alerts": True,
            "notify_requests": True,
            "notify_email": True,
            "verification_status": "verified",
            "is_active": True,
            "is_sample_data": True,
            "created_at": now,
            "updated_at": now,
        },
    ]
    for u in users_seed:
        await db.users.update_one({"email": u["email"]}, {"$setOnInsert": u}, upsert=True)

    user_doc = await db.users.find_one({"email": "user@lifeline.demo"})
    vol_user = await db.users.find_one({"email": "volunteer@lifeline.demo"})
    org_user = await db.users.find_one({"email": "org@lifeline.demo"})

    # 2. Emergency Categories (10)
    categories = [
        ("floods", {"en": "Floods", "te": "వరదలు", "hi": "बाढ़"}, "high", 1),
        ("earthquakes", {"en": "Earthquakes", "te": "భూకంపాలు", "hi": "भूकंप"}, "moderate", 2),
        ("cyclones", {"en": "Cyclones", "te": "తుఫానులు", "hi": "चक्रवात"}, "critical", 3),
        ("landslides", {"en": "Landslides", "te": "కొండచరియలు", "hi": "भूस्खलन"}, "high", 4),
        ("fire-accidents", {"en": "Fire Accidents", "te": "అగ్ని ప్రమాదాలు", "hi": "आग दुर्घटनाएँ"}, "high", 5),
        ("road-accidents", {"en": "Road Accidents", "te": "రోడ్డు ప్రమాదాలు", "hi": "सड़क दुर्घटनाएँ"}, "high", 6),
        ("medical-emergencies", {"en": "Medical Emergencies", "te": "వైద్య అత్యవసరాలు", "hi": "चिकित्सा आपातकाल"}, "critical", 7),
        ("chemical-hazards", {"en": "Chemical Hazards", "te": "రసాయన ప్రమాదాలు", "hi": "रासायनिक खतरे"}, "critical", 8),
        ("industrial-accidents", {"en": "Industrial Accidents", "te": "పారిశ్రామిక ప్రమాదాలు", "hi": "औद्योगिक दुर्घटनाएँ"}, "high", 9),
        ("local-emergencies", {"en": "Local Emergencies", "te": "స్థానిక అత్యవసరాలు", "hi": "स्थानीय आपातस्थितियाँ"}, "moderate", 10),
    ]
    for slug, name, risk, order in categories:
        await db.emergency_categories.update_one(
            {"slug": slug},
            {
                "$setOnInsert": {
                    "slug": slug,
                    "name": name,
                    "default_risk_level": risk,
                    "display_order": order,
                    "is_active": True,
                    "updated_at": now,
                }
            },
            upsert=True,
        )

    # 3. Emergency Guides (sample starter records)
    flood_cat = await db.emergency_categories.find_one({"slug": "floods"})
    if await db.emergency_guides.count_documents({}) == 0 and flood_cat:
        await db.emergency_guides.insert_one(
            {
                "category_id": str(flood_cat["_id"]),
                "slug": "floods",
                "title": {"en": "Floods", "te": "వరదలు", "hi": "बाढ़"},
                "risk_level": "high",
                "before_steps": {"en": ["Prepare a 72-hour Go-Bag.", "Locate verified elevated shelter."]},
                "during_steps": {"en": ["Switch off main electricity.", "Avoid moving floodwater."]},
                "after_steps": {"en": ["Boil drinking water.", "Photograph damage for recovery claims."]},
                "source_name": "NDMA / SDMA Public Guide (Sample)",
                "is_verified": True,
                "is_sample_data": True,
                "last_updated_at": now,
            }
        )

    # 4. Emergency Alerts
    if await db.emergency_alerts.count_documents({}) == 0:
        await db.emergency_alerts.insert_many(
            [
                {
                    "title": "Low-Lying Underpass Waterlogged — Convent Junction",
                    "description": "Avoid due to standing rainwater; use elevated NH-16 bypass.",
                    "severity": "high",
                    "alert_type": "road_closure",
                    "affected_area_label": "Convent Junction Rail Underpass (Sample)",
                    "source_name": "Traffic Police Advisory (Sample)",
                    "verification_status": "verified",
                    "is_sample_data": True,
                    "last_updated_at": now,
                },
                {
                    "title": "Coastal High-Tide / Surge Watch Strip",
                    "description": "Stay clear of sea-wall footpaths until official all-clear.",
                    "severity": "high",
                    "alert_type": "affected_area",
                    "affected_area_label": "Beach Road Frontage (Sample)",
                    "source_name": "IMD / Coastal Alert Cell (Sample)",
                    "verification_status": "verified",
                    "is_sample_data": True,
                    "last_updated_at": now,
                },
            ]
        )

    # 5. Organisations
    if await db.organisations.count_documents({}) == 0:
        await db.organisations.insert_many(
            [
                {
                    "owner_user_id": str(org_user["_id"]),
                    "name": "Seva Relief Trust (Sample NGO)",
                    "org_type": "NGO",
                    "contact_phone": "0891-2740312",
                    "service_areas": ["Dwaraka Nagar", "Gandhi Nagar", "MVP Colony"],
                    "capabilities": ["Food Distribution", "Clothing", "Shelter Management"],
                    "verification_status": "verified",
                    "is_sample_data": True,
                    "created_at": now,
                },
                {
                    "owner_user_id": None,
                    "name": "Harbour Youth Aid Collective (Pending)",
                    "org_type": "Volunteer Group",
                    "contact_phone": "0891-2990011",
                    "service_areas": ["Old Harbour Lane"],
                    "capabilities": ["General Assistance"],
                    "verification_status": "pending",
                    "is_sample_data": True,
                    "created_at": now,
                },
            ]
        )

    # 6. Volunteers
    if await db.volunteers.count_documents({}) == 0:
        await db.volunteers.insert_many(
            [
                {
                    "user_id": str(vol_user["_id"]),
                    "name": "Karthik Reddy",
                    "phone": "98480 00202",
                    "email": "volunteer@lifeline.demo",
                    "location": "Dwaraka Nagar",
                    "categories": ["food", "shelter"],
                    "skills": "First Aid, Supply Sorting",
                    "availability": "Evenings & Weekends",
                    "verification_status": "verified",
                    "completed_tasks_count": 7,
                    "is_sample_data": True,
                    "created_at": now,
                },
                {
                    "name": "Divya Krishnan",
                    "phone": "98480 00521",
                    "email": "divya@lifeline.demo",
                    "location": "Gandhi Nagar",
                    "categories": ["general", "food"],
                    "skills": "Telugu/Hindi Translation",
                    "availability": "Weekdays",
                    "verification_status": "pending",
                    "completed_tasks_count": 0,
                    "is_sample_data": True,
                    "created_at": now,
                },
            ]
        )

    # 7. Safe Locations (verified + 1 unverified demo record)
    if await db.safe_locations.count_documents({}) == 0:
        await db.safe_locations.insert_many(
            [
                {
                    "name": "MVP Indoor Stadium Evacuation Centre",
                    "facility_type": "evacuation_centre",
                    "address": "Sector 5, MVP Colony Double Road",
                    "geo": {"type": "Point", "coordinates": [83.3324, 17.7418]},
                    "contact_phone": "0891-2759800 (Sample)",
                    "capacity_total": 600,
                    "capacity_available": 390,
                    "has_water": True,
                    "has_food": True,
                    "has_medical": True,
                    "wheelchair_accessible": True,
                    "verified_evacuation_route": "NH-16 Elevated Corridor (Sample)",
                    "verification_status": "verified",
                    "source_name": "DDMA Evacuation Plan (Sample)",
                    "is_sample_data": True,
                    "last_updated_at": now,
                },
                {
                    "name": "Private Community Hall — East Harbour Lane",
                    "facility_type": "shelter",
                    "address": "Near Old Harbour Drain Road (Unconfirmed)",
                    "geo": {"type": "Point", "coordinates": [83.2961, 17.7028]},
                    "contact_phone": "Not verified",
                    "capacity_total": 80,
                    "capacity_available": None,
                    "has_water": False,
                    "has_food": False,
                    "has_medical": False,
                    "wheelchair_accessible": False,
                    "verified_evacuation_route": None,
                    "verification_status": "unverified",
                    "source_name": "Crowd Submission (Pending Check)",
                    "is_sample_data": True,
                    "last_updated_at": now,
                },
            ]
        )

    # 8. Resources
    if await db.resources.count_documents({}) == 0:
        await db.resources.insert_many(
            [
                {
                    "category": "water",
                    "name": "Municipal Water Refill Station — Sector 4",
                    "provider_name": "Civic Water Works (Sample)",
                    "area": "MVP Colony",
                    "status": "available",
                    "quantity": 4500,
                    "unit": "litres",
                    "contact": "0891-2550410 (Sample)",
                    "geo": {"type": "Point", "coordinates": [83.3291, 17.7392]},
                    "source_name": "Municipal Utility Desk (Sample)",
                    "is_sample_data": True,
                    "last_updated_at": now,
                },
                {
                    "category": "food",
                    "name": "Community Kitchen — ZP High School Hall",
                    "provider_name": "Seva Relief Trust (Sample NGO)",
                    "area": "Dwaraka Nagar",
                    "status": "available",
                    "quantity": 320,
                    "unit": "meal packs",
                    "contact": "0891-2740312 (Sample)",
                    "geo": {"type": "Point", "coordinates": [83.3145, 17.7268]},
                    "source_name": "Seva Relief Feed (Sample)",
                    "is_sample_data": True,
                    "last_updated_at": now,
                },
            ]
        )

    # 9. Notifications (welcome entry for demo user)
    if await db.notifications.count_documents({}) == 0 and user_doc:
        await db.notifications.insert_many(
            [
                {
                    "user_id": str(user_doc["_id"]),
                    "channel": "in_app",
                    "type": "alert",
                    "title": "Sample Flood Preparedness Advisory",
                    "message": "Review your nearest verified evacuation centre before heavy rainfall.",
                    "is_read": False,
                    "created_at": now,
                },
                {
                    "user_id": str(user_doc["_id"]),
                    "channel": "in_app",
                    "type": "request_update",
                    "title": "LIFELINE Backend Connected",
                    "message": "Your MongoDB Atlas database has been seeded with sample LIFELINE records.",
                    "is_read": False,
                    "created_at": now,
                },
            ]
        )

    print("LIFELINE seed complete!")
    print("Demo accounts (Password: Demo@1234):")
    print("  - General User : user@lifeline.demo")
    print("  - Volunteer    : volunteer@lifeline.demo")
    print("  - Organisation : org@lifeline.demo")
    print("  - Admin        : admin@lifeline.demo")
    await close_client()


if __name__ == "__main__":
    asyncio.run(seed())
