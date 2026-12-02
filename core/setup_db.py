import argparse
import json
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path

from core.config import BASE_DIR, DB_PATH
from core.security import hash_password

SCHEMA_PATH = BASE_DIR / "core" / "virtual_classroom.sql"
SEED_MARKER = "-- Du lieu duoi day chi danh cho demo/kiem thu"
TABLES = (
    "NGUOI_DUNG",
    "SINH_VIEN",
    "GIAO_VIEN",
    "MON_HOC",
    "HOC_KY",
    "LOP_HOC_PHAN",
    "DANG_KY",
    "DIEM",
)
STATES = {
    "SINH_VIEN": {
        "Đang học": "DANG_HOC",
        "Bảo lưu": "BAO_LUU",
        "Đã tốt nghiệp": "TOT_NGHIEP",
        "Nghỉ học": "THOI_HOC",
    },
    "GIAO_VIEN": {
        "Đang công tác": "DANG_CONG_TAC",
        "Tạm nghỉ": "TAM_NGHI",
        "Nghỉ việc": "NGHI_VIEC",
    },
    "DANG_KY": {"Đã duyệt": "DANG_KY", "Thành công": "DANG_KY", "Đã hủy": "DA_HUY"},
}


def state(table: str, value: str) -> str:
    mapping = STATES[table]
    if value in mapping.values():
        return value
    if value not in mapping:
        raise ValueError(f"Trạng thái chưa có ánh xạ: {table}: {value!r}")
    return mapping[value]


def check_database(conn: sqlite3.Connection):
    if conn.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("Database có khóa ngoại không hợp lệ.")
    if conn.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise ValueError("Database không vượt qua integrity_check.")


def migrate(conn: sqlite3.Connection, source: Path, backup: Path) -> dict:
    original = sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)
    snapshot = sqlite3.connect(backup)
    try:
        original.backup(snapshot)
    finally:
        original.close()
        snapshot.close()
    old = sqlite3.connect(backup.as_uri() + "?mode=ro", uri=True)
    old.row_factory = sqlite3.Row
    report = {
        "source": str(source),
        "backup": str(backup),
        "counts": {},
        "pending_schedules": [],
        "recalculated_totals": [],
        "normalized_registration_times": [],
        "notes": [
            "Học kỳ mặc định DONG; cửa sổ đăng ký và hạn điểm dùng "
            "mốc bắt đầu/kết thúc cũ. Giáo vụ phải cấu hình trước khi mở.",
            "Lịch theo tiết chưa được chuyển thành giờ. Lịch cũ lưu "
            "trong pending_schedules; không tự đoán giờ.",
            "Đăng ký cũ được giữ để bảo toàn lịch sử, kể cả học kỳ "
            "đã kết thúc hoặc sinh viên đã đổi trạng thái.",
        ],
    }
    try:
        names = {
            row[0]
            for row in old.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            )
        }
        if names != set(TABLES):
            raise ValueError(
                "Nguồn không phải database 8 bảng cũ; không tự chuyển đổi."
            )
        if old.execute("PRAGMA foreign_key_check").fetchall():
            raise ValueError("Nguồn có FK lỗi; cần xử lý trước khi migrate.")
        triggers = conn.execute(
            "SELECT name,sql FROM sqlite_master WHERE type='trigger'"
        ).fetchall()
        conn.execute("BEGIN IMMEDIATE")
        for name, _sql in triggers:
            conn.execute(f'DROP TRIGGER "{name}"')
        for table in TABLES:
            rows = old.execute(f'SELECT * FROM "{table}"').fetchall()
            report["counts"][table] = len(rows)
            target_columns = [
                row[1] for row in conn.execute(f'PRAGMA table_info("{table}")')
            ]
            for row in rows:
                data = dict(row)
                for key in data:
                    if key.startswith("ma_") and data[key] is not None:
                        data[key] = str(data[key])
                if table == "NGUOI_DUNG":
                    if data["vai_tro"] == "QUAN_LY":
                        data["vai_tro"] = "ADMIN"
                    password = str(data["mat_khau_ma_hoa"])
                    if password.startswith("pbkdf2_sha256$"):
                        raise ValueError(
                            "Nguồn chứa hash cần kiểm tra định dạng trước khi migrate."
                        )
                    if password.startswith(("$", "sha256$", "bcrypt")):
                        raise ValueError(
                            "Định dạng hash cũ chưa được hỗ trợ; không tự đoán mật khẩu."
                        )
                    data["mat_khau_ma_hoa"] = hash_password(password)
                    data["trang_thai"] = "HOAT_DONG"
                elif table in STATES:
                    data["trang_thai"] = state(table, data["trang_thai"])
                    if table == "DANG_KY" and len(data["ngay_dang_ky"]) == 10:
                        old_date = data["ngay_dang_ky"]
                        datetime.strptime(old_date, "%Y-%m-%d")
                        data["ngay_dang_ky"] = old_date + " 00:00:00"
                        report["normalized_registration_times"].append(
                            {
                                "ma_dang_ky": data["ma_dang_ky"],
                                "original": old_date,
                                "normalized": data["ngay_dang_ky"],
                                "note": "Nguồn chỉ có ngày; 00:00:00 là quy ước, không phải giờ đăng ký thực tế.",
                            }
                        )
                elif table == "HOC_KY":
                    data.update(
                        trang_thai="DONG",
                        ngay_mo_dang_ky=data["ngay_bat_dau"] + " 00:00:00",
                        ngay_dong_dang_ky=data["ngay_ket_thuc"] + " 23:59:59",
                        han_nhap_sua_diem=data["ngay_ket_thuc"] + " 23:59:59",
                    )
                elif table == "LOP_HOC_PHAN":
                    report["pending_schedules"].append(
                        {
                            "ma_lop_hoc_phan": data["ma_lop_hoc_phan"],
                            "phong_hoc": data.get("phong_hoc"),
                            "lich_hoc": data.get("lich_hoc"),
                        }
                    )
                values = [data.get(column) for column in target_columns]
                columns = ",".join(f'"{column}"' for column in target_columns)
                placeholders = ",".join("?" for _ in values)
                conn.execute(
                    f'INSERT INTO "{table}"({columns}) VALUES({placeholders})', values
                )
        mismatches = conn.execute("""
            SELECT n.ma_nguoi_dung FROM NGUOI_DUNG n
            WHERE EXISTS (SELECT 1 FROM SINH_VIEN s WHERE s.ma_nguoi_dung=n.ma_nguoi_dung)
                AND n.vai_tro <> 'SINH_VIEN'
               OR EXISTS (SELECT 1 FROM GIAO_VIEN g WHERE g.ma_nguoi_dung=n.ma_nguoi_dung)
                AND n.vai_tro <> 'GIAO_VIEN'
        """).fetchall()
        if mismatches:
            raise ValueError("Vai trò và hồ sơ cũ không khớp.")
        for row in conn.execute("""
            SELECT ma_diem,diem_tong_ket,
                CASE WHEN diem_bai_tap IS NULL OR diem_giua_ky IS NULL OR diem_cuoi_ky IS NULL
                THEN NULL ELSE round(0.2*diem_bai_tap+0.3*diem_giua_ky+0.5*diem_cuoi_ky,2) END
            FROM DIEM
        """).fetchall():
            if row[1] != row[2]:
                report["recalculated_totals"].append(
                    {"ma_diem": row[0], "old_total": row[1], "new_total": row[2]}
                )
            conn.execute(
                "UPDATE DIEM SET diem_tong_ket=? WHERE ma_diem=?", (row[2], row[0])
            )
        for table, count in report["counts"].items():
            if conn.execute(f'SELECT count(*) FROM "{table}"').fetchone()[0] != count:
                raise ValueError(f"Số bản ghi sau migrate không khớp: {table}")
        check_database(conn)
        for _name, sql in triggers:
            conn.execute(sql)
        conn.commit()
        return report
    except (sqlite3.Error, ValueError, KeyError):
        conn.rollback()
        raise
    finally:
        old.close()


def initialize(target: Path, source: Path | None = None, demo: bool = False) -> dict:
    target = target.resolve()
    if target.exists():
        raise FileExistsError(f"Đích đã tồn tại; không ghi đè: {target}")
    if source is not None:
        source = source.resolve()
        if not source.is_file() or source.stat().st_size == 0:
            raise ValueError("Database nguồn không tồn tại hoặc rỗng.")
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
        if source is not None:
            backup_dir = target.parent / "backups"
            backup_dir.mkdir(exist_ok=True)
            report = migrate(conn, source, backup_dir / ("legacy-" + stamp + ".db"))
            report.update(mode="migration", target=str(target))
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
        description="Khởi tạo / migrate SQLite mà không ghi đè DB."
    )
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument("--demo", action="store_true")
    modes.add_argument("--empty", action="store_true")
    modes.add_argument("--migrate", action="store_true")
    parser.add_argument(
        "--source", type=Path, default=BASE_DIR / "core" / "legacy_academic.db"
    )
    parser.add_argument("--target", type=Path, default=DB_PATH)
    args = parser.parse_args()
    report = initialize(args.target, args.source if args.migrate else None, args.demo)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
