import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(
    os.environ.get("QLGV_DB_PATH", BASE_DIR / "core" / "QLGiaoVu_v2.db")
).resolve()
DATABASE_URL = f"sqlite:///{DB_PATH}"
