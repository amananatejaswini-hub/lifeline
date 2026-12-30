from datetime import datetime, timezone
from email.message import EmailMessage
import logging
import smtplib
from typing import Optional

from app.core.config import get_settings
from app.core.database import get_db

logger = logging.getLogger(__name__)


async def create_notification(
    user_id: str,
    notif_type: str,
    title: str,
    message: str,
    related_entity_type: Optional[str] = None,
    related_entity_id: Optional[str] = None,
    send_email_to: Optional[str] = None,
) -> None:
    """Save an in-app notification in MongoDB and optionally dispatch SMTP email."""
    db = get_db()
    doc = {
        "user_id": user_id,
        "channel": "in_app",
        "type": notif_type,
        "title": title,
        "message": message,
        "related_entity_type": related_entity_type,
        "related_entity_id": related_entity_id,
        "is_read": False,
        "email_sent_at": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    if send_email_to:
        if try_send_email(send_email_to, f"[LIFELINE] {title}", message):
            doc["email_sent_at"] = datetime.now(timezone.utc).isoformat()

    await db.notifications.insert_one(doc)


def try_send_email(to_email: str, subject: str, body: str) -> bool:
    """Send email via SMTP when credentials are configured; safely skip in dev."""
    settings = get_settings()
    if not (settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD):
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = settings.SMTP_USER
        msg["To"] = to_email
        msg.set_content(body)
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=8) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as exc:
        logger.warning("Email send skipped/failed: %s", exc)
        return False
