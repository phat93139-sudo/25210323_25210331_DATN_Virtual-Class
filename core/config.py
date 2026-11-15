import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(
    os.environ.get("QLGV_DB_PATH", BASE_DIR / "core" / "virtual_classroom.db")
).resolve()
DATABASE_URL = f"sqlite:///{DB_PATH}"
