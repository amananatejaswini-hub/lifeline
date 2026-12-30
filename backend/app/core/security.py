from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import os
from typing import Any, Dict
import jwt

from app.core.config import get_settings

# Use Argon2 via pwdlib when installed; fall back to stdlib salted scrypt
# so local development works cleanly out of the box.
try:
    from pwdlib import PasswordHash

    _password_hasher = PasswordHash.recommended()
except ImportError:
    _password_hasher = None


def hash_password(plain_password: str) -> str:
    if _password_hasher is not None:
        return _password_hasher.hash(plain_password)
    salt = os.urandom(16)
    derived = hashlib.scrypt(plain_password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return f"scrypt${salt.hex()}${derived.hex()}"


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False
    if hashed_password.startswith("scrypt$"):
        try:
            _, salt_hex, hash_hex = hashed_password.split("$", 2)
            salt = bytes.fromhex(salt_hex)
            expected = bytes.fromhex(hash_hex)
            actual = hashlib.scrypt(plain_password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
            return hmac.compare_digest(actual, expected)
        except Exception:
            return False
    if _password_hasher is not None:
        try:
            return _password_hasher.verify(plain_password, hashed_password)
        except Exception:
            return False
    return False


def create_access_token(subject: str, role: str, extra: Dict[str, Any] | None = None) -> str:
    settings = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload: Dict[str, Any] = {
        "sub": subject,
        "role": role,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    if extra:
        payload.update(extra)
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> Dict[str, Any]:
    settings = get_settings()
    return jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
