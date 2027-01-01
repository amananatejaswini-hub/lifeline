from collections import defaultdict, deque
from contextlib import asynccontextmanager
import logging
from pathlib import Path
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.core.database import close_client, ensure_indexes, get_db
from app.routers import (
    admin,
    auth,
    community,
    intelligence,
    notifications,
    recovery,
    resources,
    safezones,
    women_safety,
)

logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    try:
        await ensure_indexes()
        logger.info("LIFELINE connected to MongoDB and ensured indexes.")
    except Exception as exc:
        logger.warning(
            "MongoDB not reachable at startup (%s). API started in degraded mode; configure MONGODB_URI in backend/.env.",
            exc,
        )
    yield
    await close_client()


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description=(
        "Unified Emergency Preparedness, Resource and Recovery Management Platform — "
        "REST API powering web and future mobile clients."
    ),
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()] or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False if origins == ["*"] else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lightweight in-memory rate limiter for auth routes + security headers
_AUTH_HITS: dict[str, deque[float]] = defaultdict(deque)
AUTH_RATE_LIMIT = 20  # max requests per IP per 60s


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    if request.url.path.startswith(f"{settings.API_PREFIX}/auth/"):
        client_ip = (request.client.host if request.client else "unknown")
        now = time.monotonic()
        bucket = _AUTH_HITS[client_ip]
        while bucket and now - bucket[0] > 60.0:
            bucket.popleft()
        if len(bucket) >= AUTH_RATE_LIMIT:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many authentication requests. Please wait a minute and retry."},
            )
        bucket.append(now)

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# Mount uploaded damage report photos directory
Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Mount all module routers under /api/v1
prefix = settings.API_PREFIX
app.include_router(auth.router, prefix=prefix)
app.include_router(intelligence.router, prefix=prefix)
app.include_router(safezones.router, prefix=prefix)
app.include_router(resources.router, prefix=prefix)
app.include_router(community.router, prefix=prefix)
app.include_router(recovery.router, prefix=prefix)
app.include_router(notifications.router, prefix=prefix)
app.include_router(admin.router, prefix=prefix)
app.include_router(women_safety.router, prefix=prefix)


@app.get("/", tags=["Health"])
async def root():
    return {
        "name": settings.APP_NAME,
        "tagline": "Prepared Before. Protected During. Supported After.",
        "docs_url": "/docs",
        "api_prefix": prefix,
    }


@app.get("/health", tags=["Health"])
async def health():
    db_status = "disconnected"
    try:
        db = get_db()
        await db.command("ping")
        db_status = "connected"
    except Exception:
        db_status = "unreachable"
    return {"status": "ok", "database": db_status, "env": settings.APP_ENV}
