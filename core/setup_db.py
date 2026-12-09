import argparse
import json
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path

from core.config import BASE_DIR, DB_PATH

SCHEMA_PATH = BASE_DIR / "core" / "virtual_classroom.sql"
SEED_MARKER = "-- Du lieu duoi day chi danh cho demo/kiem thu"


def check_database(conn: sqlite3.Connection):
    if conn.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("Database có khóa ngoại không hợp lệ.")
    if conn.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise ValueError("Database không vượt qua integrity_check.")


def initialize(target: Path, demo: bool = False) -> dict:
    target = target.resolve()
    if target.exists():
        raise FileExistsError(f"Đích đã tồn tại; không ghi đè: {target}")
    target.parent.mkdir(parents=True, exist_ok=True)
    stamp = (
        datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        + "-"
        + uuid.uuid4().hex[:8]
    )
    staging = target.with_name(target.name + "." + stamp + ".partial")
    conn = sqlite3.connect(staging)
    report = {"mode": "demo" if demo else "empty", "target": str(target)}
    try:
        script = SCHEMA_PATH.read_text(encoding="utf-8")
        conn.executescript(
            script if demo else script.split(SEED_MARKER)[0] + "\nCOMMIT;"
        )
        check_database(conn)
        conn.close()
        report_path = target.with_name(target.name + "." + stamp + ".report.json")
        report_path.write_text(
            json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        os.link(staging, target)
        report["report_path"] = str(report_path)
        return report
    finally:
        conn.close()
        staging.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(
        description="Khởi tạo SQLite mà không ghi đè DB."
    )
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument("--demo", action="store_true")
    modes.add_argument("--empty", action="store_true")
    
    parser.add_argument("--target", type=Path, default=DB_PATH)
    args = parser.parse_args()
    report = initialize(args.target, args.demo)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
