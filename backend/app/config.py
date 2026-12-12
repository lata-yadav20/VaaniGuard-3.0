"""Application configuration for VaaniGuard 3.0."""

from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATABASE_PATH = Path(os.getenv("VAANIGUARD_DB_PATH", str(DATA_DIR / "vaaniguard.db")))

APP_TITLE = "VaaniGuard 3.0 API"
APP_VERSION = "0.1.0"

# NeuroCall integration is strictly simulated in the sandbox unless authorized otherwise.
NEUROCALL_MODE = "simulated"

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
