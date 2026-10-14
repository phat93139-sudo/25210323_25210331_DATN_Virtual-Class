import hashlib
import os
import sqlite3
import tempfile
import unittest
from pathlib import Path

WORKDIR = tempfile.TemporaryDirectory(prefix="qlgv-api-tests-")
TEST_DB = Path(WORKDIR.name) / "api.db"
os.environ["QLGV_DB_PATH"] = str(TEST_DB)

from fastapi.testclient import TestClient

from api.dependencies import session_lock, sessions
from app.main import app
from core.config import BASE_DIR
from core.database import engine
from core.security import verify_password
from core.setup_db import initialize


class IntegrationTests(unittest.TestCase):
    def setUp(self):
        engine.dispose()
        TEST_DB.unlink(missing_ok=True)
        initialize(TEST_DB, demo=True)
        with session_lock:
            sessions.clear()
        self.client = TestClient(app)
        self.client.__enter__()
        self.addCleanup(self.client.__exit__, None, None, None)

    def login(self, username="admin"):
        response = self.client.post(
            "/auth/login", json={"ten_dang_nhap": username, "mat_khau": "DemoOnly2026!"}
        )
        self.assertEqual(200, response.status_code, response.text)
        body = response.json()
        self.assertNotIn("mat_khau_ma_hoa", body)
        return {"Authorization": "Bearer " + body["access_token"]}

    def execute(self, sql, args=()):
        conn = sqlite3.connect(TEST_DB)
        try:
            conn.execute("PRAGMA foreign_keys=ON")
            conn.execute("PRAGMA recursive_triggers=ON")
            cursor = conn.execute(sql, args)
            result = cursor.fetchall()
            conn.commit()
            return result
        finally:
            conn.close()

    def test_protected_endpoints(self):
        for url in [
            "/sinh-vien/",
            "/giang-vien/",
            "/mon-hoc/",
            "/hoc-ky/",
            "/lop-hoc-phan/",
            "/lich-hoc/",
            "/dang-ky/",
            "/diem/",
        ]:
            with self.subTest(url=url):
                self.assertEqual(401, self.client.get(url).status_code)

    def test_login_profiles_and_statistics(self):
        headers = self.login("ADMIN")
        self.assertEqual(
            {"tong_sinh_vien": 3, "tong_giang_vien": 2, "tong_mon_hoc": 3},
            self.client.get("/sinh-vien/thong-ke/tong-quan", headers=headers).json(),
        )
        profile = self.client.get("/sinh-vien/me", headers=self.login("sv01")).json()
        self.assertEqual("SV01", profile["ma_sinh_vien"])
        self.assertEqual("ND_SV01", profile["ma_nguoi_dung"])
        self.assertEqual("DANG_HOC", profile["trang_thai"])
        teacher = self.client.get("/giang-vien/me", headers=self.login("gv01")).json()
        self.assertEqual("GV01", teacher["ma_giao_vien"])

    def test_bad_password(self):
        self.assertEqual(
            401,
            self.client.post(
                "/auth/login", json={"ten_dang_nhap": "admin", "mat_khau": "wrong"}
            ).status_code,
        )

    def test_locked_account_invalidates_session(self):
        headers = self.login()
        self.execute(
            "UPDATE NGUOI_DUNG SET trang_thai='BI_KHOA' WHERE ma_nguoi_dung='ND_ADMIN'"
        )
        self.assertEqual(
            401, self.client.get("/sinh-vien/", headers=headers).status_code
        )
        self.assertEqual(
            401,
            self.client.post(
                "/auth/login",
                json={"ten_dang_nhap": "admin", "mat_khau": "DemoOnly2026!"},
            ).status_code,
        )

    def test_logout_revokes_token(self):
        headers = self.login()
        self.assertEqual(
            200, self.client.post("/auth/logout", headers=headers).status_code
        )
        self.assertEqual(
            401, self.client.get("/sinh-vien/", headers=headers).status_code
        )

    def test_password_change(self):
        headers = self.login()
        self.assertEqual(
            200,
            self.client.put(
                "/auth/doi-mat-khau",
                headers=headers,
                json={
                    "mat_khau_cu": "DemoOnly2026!",
                    "mat_khau_moi": "ChangedDemo2026!",
                },
            ).status_code,
        )
        self.assertEqual(
            401, self.client.get("/sinh-vien/", headers=headers).status_code
        )
        self.assertEqual(
            200,
            self.client.post(
                "/auth/login",
                json={"ten_dang_nhap": "admin", "mat_khau": "ChangedDemo2026!"},
            ).status_code,
        )

    def test_student_scope(self):
        headers = self.login("sv01")
        self.assertEqual(
            403, self.client.get("/sinh-vien/SV02", headers=headers).status_code
        )
        self.assertEqual(
            403, self.client.get("/sinh-vien/", headers=headers).status_code
        )
        grades = self.client.get("/diem/", headers=headers).json()
        self.assertEqual({"DK01", "DK03"}, {grade["ma_dang_ky"] for grade in grades})
        registrations = self.client.get("/dang-ky/", headers=headers).json()
        self.assertEqual({"SV01"}, {row["ma_sinh_vien"] for row in registrations})

    def test_teacher_class_schedule_scope(self):
        headers = self.login("gv01")
        classes = self.client.get("/lop-hoc-phan/", headers=headers).json()
        self.assertEqual({"GV01"}, {row["ma_giao_vien"] for row in classes})
        schedules = self.client.get("/lich-hoc/", headers=headers).json()
        self.assertEqual(
            {"LHP01", "LHP03"}, {row["ma_lop_hoc_phan"] for row in schedules}
        )

    def test_student_create_update_delete(self):
        headers = self.login()
        payload = {
            "ma_sinh_vien": "SV_ALPHA",
            "ten_dang_nhap": "newstudent",
            "mat_khau": "NewDemo2026!",
            "ho_ten": "New student",
            "ngay_sinh": "2005-01-02",
            "trang_thai": "DANG_HOC",
        }
        response = self.client.post("/sinh-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual("SV_ALPHA", response.json()["ma_sinh_vien"])
        self.assertEqual(
            200,
            self.client.put(
                "/sinh-vien/SV_ALPHA",
                headers=headers,
                json={"ho_ten": "Updated", "trang_thai": "BAO_LUU"},
            ).status_code,
        )
        self.assertEqual(
            204, self.client.delete("/sinh-vien/SV_ALPHA", headers=headers).status_code
        )

    def test_atomic_account_profile_failure(self):
        response = self.client.post(
            "/sinh-vien/",
            headers=self.login(),
            json={
                "ma_sinh_vien": "SV01",
                "ten_dang_nhap": "rollback_test",
                "mat_khau": "NewDemo2026!",
                "ho_ten": "Duplicate",
            },
        )
        self.assertEqual(409, response.status_code, response.text)
        self.assertEqual(
            [(0,)],
            self.execute(
                "SELECT count(*) FROM NGUOI_DUNG WHERE ten_dang_nhap='rollback_test'"
            ),
        )

    def test_duplicate_username(self):
        response = self.client.post(
            "/sinh-vien/",
            headers=self.login(),
            json={
                "ma_sinh_vien": "NEW",
                "ten_dang_nhap": "admin",
                "mat_khau": "NewDemo2026!",
                "ho_ten": "Duplicate",
            },
        )
        self.assertEqual(409, response.status_code, response.text)
        self.assertEqual(
            [(0,)],
            self.execute("SELECT count(*) FROM SINH_VIEN WHERE ma_sinh_vien='NEW'"),
        )

    def test_delete_referenced_student(self):
        self.assertEqual(
            409, self.client.delete("/sinh-vien/SV01", headers=self.login()).status_code
        )
        self.assertEqual(
            [(1,)],
            self.execute("SELECT count(*) FROM SINH_VIEN WHERE ma_sinh_vien='SV01'"),
        )

    def test_invalid_input(self):
        headers = self.login()
        for payload in [
            {"ho_ten": "   "},
            {"ho_ten": "Test", "trang_thai": "Đang học"},
            {"ho_ten": "Test", "ngay_sinh": "2005-02-30"},
        ]:
            self.assertEqual(
                422,
                self.client.put(
                    "/sinh-vien/SV01", headers=headers, json=payload
                ).status_code,
            )

    def test_register_cancel_reactivate(self):
        headers = self.login("sv03")
        response = self.client.post(
            "/dang-ky/", headers=headers, json={"ma_lop_hoc_phan": "LHP03"}
        )
        self.assertEqual(201, response.status_code, response.text)
        ma = response.json()["ma_dang_ky"]
        self.assertIsInstance(ma, str)
        self.assertEqual(
            200, self.client.put(f"/dang-ky/{ma}/huy", headers=headers).status_code
        )
        response = self.client.put(f"/dang-ky/{ma}/dang-ky-lai", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(ma, response.json()["ma_dang_ky"])
        self.assertEqual(
            409,
            self.client.post(
                "/dang-ky/", headers=headers, json={"ma_lop_hoc_phan": "LHP03"}
            ).status_code,
        )

    def test_full_class_and_grade_cancellation(self):
        self.assertEqual(
            409,
            self.client.post(
                "/dang-ky/",
                headers=self.login("sv03"),
                json={"ma_lop_hoc_phan": "LHP01"},
            ).status_code,
        )
        self.assertEqual(
            409,
            self.client.put(
                "/dang-ky/DK01/huy", headers=self.login("sv01")
            ).status_code,
        )

    def test_registration_ownership(self):
        self.assertEqual(
            403,
            self.client.put(
                "/dang-ky/DK04/huy", headers=self.login("sv01")
            ).status_code,
        )
        self.assertEqual(
            422,
            self.client.post(
                "/dang-ky/",
                headers=self.login("sv01"),
                json={"ma_lop_hoc_phan": "LHP03", "ma_sinh_vien": "SV03"},
            ).status_code,
        )

    def test_teacher_grade_permissions(self):
        self.assertEqual(
            403,
            self.client.put(
                "/diem/D01", headers=self.login("gv02"), json={"diem_bai_tap": 5}
            ).status_code,
        )
        self.assertEqual(
            403,
            self.client.put(
                "/diem/D01", headers=self.login(), json={"diem_bai_tap": 5}
            ).status_code,
        )
        response = self.client.put(
            "/diem/D01",
            headers=self.login("gv01"),
            json={"diem_bai_tap": 8, "diem_giua_ky": 7, "diem_cuoi_ky": 9},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(8.2, response.json()["diem_tong_ket"])
        response = self.client.put(
            "/diem/D01", headers=self.login("gv01"), json={"diem_bai_tap": None}
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertIsNone(response.json()["diem_tong_ket"])

    def test_grade_creation(self):
        headers = self.login("gv02")
        response = self.client.post(
            "/diem/",
            headers=headers,
            json={
                "ma_dang_ky": "DK04",
                "diem_bai_tap": 8,
                "diem_giua_ky": 7,
                "diem_cuoi_ky": 9,
            },
        )
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(8.2, response.json()["diem_tong_ket"])
        self.assertEqual(
            422,
            self.client.put(
                "/diem/" + response.json()["ma_diem"],
                headers=headers,
                json={"diem_bai_tap": 11},
            ).status_code,
        )
        self.assertEqual(
            422,
            self.client.put(
                "/diem/" + response.json()["ma_diem"],
                headers=headers,
                json={"diem_tong_ket": 10},
            ).status_code,
        )

    def test_grade_deadline_independent_of_registration_state(self):
        admin = self.login()
        teacher = self.login("gv01")
        response = self.client.put(
            "/hoc-ky/HK01", headers=admin, json={"trang_thai": "DONG"}
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            200,
            self.client.put(
                "/diem/D01", headers=teacher, json={"diem_bai_tap": 9}
            ).status_code,
        )
        self.assertEqual(
            200,
            self.client.put(
                "/hoc-ky/HK01",
                headers=admin,
                json={"han_nhap_sua_diem": "2000-01-01 00:00:00"},
            ).status_code,
        )
        self.assertEqual(
            409,
            self.client.put(
                "/diem/D01", headers=teacher, json={"diem_bai_tap": 9}
            ).status_code,
        )

    def test_schedule_contract(self):
        headers = self.login()
        row = self.client.get("/lich-hoc/", headers=headers).json()[0]
        ma = row.pop("ma_lich_hoc")
        response = self.client.put("/lich-hoc/" + ma, headers=headers, json=row)
        self.assertEqual(200, response.status_code, response.text)
        row["gio_bat_dau"] = "24:00"
        self.assertEqual(
            422,
            self.client.put("/lich-hoc/" + ma, headers=headers, json=row).status_code,
        )
        self.assertEqual(
            409, self.client.delete("/lich-hoc/" + ma, headers=headers).status_code
        )

    def test_class_capacity_error(self):
        response = self.client.put(
            "/lop-hoc-phan/LHP01", headers=self.login(), json={"si_so_toi_da": 1}
        )
        self.assertEqual(409, response.status_code, response.text)

    def test_connection_pragmas(self):
        with engine.connect() as conn:
            for name in ("foreign_keys", "recursive_triggers"):
                self.assertEqual(1, conn.exec_driver_sql("PRAGMA " + name).scalar_one())

    def test_static_frontend(self):
        self.assertEqual(200, self.client.get("/frontend/login.html").status_code)
        self.assertEqual(200, self.client.get("/frontend/app.js").status_code)


class MigrationTests(unittest.TestCase):
    def test_preserves_source_counts_and_backup(self):
        source = BASE_DIR / "core" / "QLGiaoVu.db"
        original_hash = hashlib.sha256(source.read_bytes()).hexdigest()
        with tempfile.TemporaryDirectory(prefix="qlgv-migration-test-") as directory:
            target = Path(directory) / "migrated.db"
            report = initialize(target, source)
            self.assertEqual(
                original_hash, hashlib.sha256(source.read_bytes()).hexdigest()
            )
            self.assertTrue(Path(report["backup"]).is_file())
            self.assertTrue(Path(report["report_path"]).is_file())
            conn = sqlite3.connect(target)
            old = sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)
            try:
                for table, count in report["counts"].items():
                    self.assertEqual(
                        count,
                        conn.execute(f'SELECT count(*) FROM "{table}"').fetchone()[0],
                    )
                backup = sqlite3.connect(report["backup"])
                try:
                    for table in report["counts"]:
                        self.assertEqual(
                            old.execute(
                                f'SELECT * FROM "{table}" ORDER BY 1'
                            ).fetchall(),
                            backup.execute(
                                f'SELECT * FROM "{table}" ORDER BY 1'
                            ).fetchall(),
                        )
                finally:
                    backup.close()
                self.assertEqual(
                    [], conn.execute("PRAGMA foreign_key_check").fetchall()
                )
                self.assertEqual(
                    [(0,)], conn.execute("SELECT count(*) FROM LICH_HOC").fetchall()
                )
                self.assertEqual(
                    [("DONG",)],
                    conn.execute("SELECT DISTINCT trang_thai FROM HOC_KY").fetchall(),
                )
                self.assertEqual(8, len(report["pending_schedules"]))
                self.assertEqual(46, len(report["normalized_registration_times"]))
                for user_id, password in old.execute(
                    "SELECT ma_nguoi_dung,mat_khau_ma_hoa FROM NGUOI_DUNG"
                ):
                    hashed = conn.execute(
                        "SELECT mat_khau_ma_hoa FROM NGUOI_DUNG WHERE ma_nguoi_dung=?",
                        (str(user_id),),
                    ).fetchone()[0]
                    self.assertTrue(verify_password(str(password), hashed))
                with self.assertRaises(FileExistsError):
                    initialize(target, source)
            finally:
                conn.close()
                old.close()

    def test_invalid_source_does_not_publish(self):
        with tempfile.TemporaryDirectory(prefix="qlgv-invalid-migration-") as directory:
            source = Path(directory) / "invalid.db"
            target = Path(directory) / "target.db"
            conn = sqlite3.connect(source)
            conn.execute("CREATE TABLE unrelated(id INTEGER)")
            conn.close()
            with self.assertRaises(ValueError):
                initialize(target, source)
            self.assertFalse(target.exists())
            self.assertEqual([], list(Path(directory).glob("*.partial")))


def tearDownModule():
    engine.dispose()
    WORKDIR.cleanup()


if __name__ == "__main__":
    unittest.main()
