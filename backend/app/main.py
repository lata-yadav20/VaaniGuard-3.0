"""FastAPI entry point for VaaniGuard 3.0."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS, APP_TITLE, APP_VERSION, DATABASE_PATH, NEUROCALL_MODE
from app.database import check_db_health, init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize SQLite on application startup."""
    init_db()
    yield


app = FastAPI(
    title=APP_TITLE,
    version=APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Health check endpoint reporting API, SQLite, and simulation status."""
    db_ok = check_db_health()
    return {
        "status": "ok" if db_ok else "degraded",
        "database": "connected" if db_ok else "error",
        "database_path": str(DATABASE_PATH),
        "neurocall_mode": NEUROCALL_MODE,
    }
