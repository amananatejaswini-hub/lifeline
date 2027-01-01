from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import get_settings

_client: Optional[AsyncIOMotorClient] = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        settings = get_settings()
        _client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=4000)
    return _client


def get_db() -> AsyncIOMotorDatabase:
    settings = get_settings()
    return get_client()[settings.MONGODB_DB_NAME]


async def ensure_indexes() -> None:
    """Create indexes for all 14 LIFELINE collections (idempotent)."""
    db = get_db()

    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")

    await db.volunteers.create_index("user_id", unique=True, sparse=True)
    await db.volunteers.create_index([("verification_status", 1), ("availability", 1)])

    await db.organisations.create_index("verification_status")
    await db.organisations.create_index("service_areas")

    await db.emergency_categories.create_index("slug", unique=True)
    await db.emergency_guides.create_index("slug", unique=True)
    await db.emergency_guides.create_index("category_id")

    await db.emergency_alerts.create_index([("verification_status", 1), ("valid_until", 1)])
    await db.emergency_alerts.create_index([("geo_boundary", "2dsphere")], sparse=True)

    await db.safe_locations.create_index([("geo", "2dsphere")], sparse=True)
    await db.safe_locations.create_index([("facility_type", 1), ("verification_status", 1)])

    await db.resources.create_index([("geo", "2dsphere")], sparse=True)
    await db.resources.create_index([("category", 1), ("status", 1)])

    await db.resource_requests.create_index([("status", 1), ("urgency", -1)])
    await db.resource_requests.create_index("dedup_fingerprint")
    await db.resource_requests.create_index("requester_user_id")

    await db.assistance_requests.create_index([("status", 1), ("category", 1)])
    await db.volunteer_assignments.create_index([("volunteer_id", 1), ("status", 1)])

    await db.recovery_reports.create_index("reporter_user_id")
    await db.recovery_requests.create_index([("user_id", 1), ("status", 1)])

    await db.notifications.create_index([("user_id", 1), ("is_read", 1), ("created_at", -1)])

    # Women Safety & Offline Location Assistance collections
    await db.emergency_contacts.create_index("user_id")
    await db.journey_sessions.create_index([("user_id", 1), ("status", 1)])
    await db.journey_locations.create_index([("journey_id", 1), ("recorded_at", -1)])
    await db.risk_zones.create_index([("geo", "2dsphere")], sparse=True)
    await db.risk_zones.create_index([("verification_status", 1), ("risk_level", 1)])
    await db.safety_reports.create_index("verification_status")
    await db.journey_history.create_index([("user_id", 1), ("completed_at", -1)])


async def close_client() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None
