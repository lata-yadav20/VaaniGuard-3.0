"""SQLite database connection and initialization utilities."""

from contextlib import contextmanager
import sqlite3
from typing import Iterator

from app.config import DATA_DIR, DATABASE_PATH


def get_connection() -> sqlite3.Connection:
    """Create a configured SQLite connection with row dictionary access."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DATABASE_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    """Yield a SQLite connection and ensure commit/close lifecycle."""
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Initialize SQLite database file and verify core connectivity."""
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS app_state (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        conn.execute(
            """
            INSERT OR IGNORE INTO app_state (key, value)
            VALUES ('schema_version', '0.1.0');
            """
        )


def check_db_health() -> bool:
    """Verify that SQLite responds to a lightweight read query."""
    with get_db() as conn:
        row = conn.execute("SELECT 1 AS ok;").fetchone()
        return bool(row and row["ok"] == 1)
