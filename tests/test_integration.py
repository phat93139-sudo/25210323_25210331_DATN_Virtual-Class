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

    def test_demo_login_roles_and_database_isolation(self):
        main_headers = self.login()
        self.execute(
            "UPDATE NGUOI_DUNG SET ten_dang_nhap='quanly01' "
            "WHERE ma_nguoi_dung='ND_ADMIN'"
        )
        self.assertEqual(
            401,
            self.client.post(
                "/auth/login",
                json={"ten_dang_nhap": "admin", "mat_khau": "DemoOnly2026!"},
            ).status_code,
        )
        for username, role, page in (
            ("admin", "ADMIN", "admin.html"),
            ("gv01", "GIAO_VIEN", "teacher.html"),
            ("sv01", "SINH_VIEN", "student.html"),
        ):
            with self.subTest(username=username):
                response = self.client.post(
                    "/demo/auth/login",
                    json={"ten_dang_nhap": username, "mat_khau": "DemoOnly2026!"},
                )
                self.assertEqual(200, response.status_code, response.text)
                body = response.json()
                self.assertEqual(role, body["vai_tro"])
                self.assertEqual("/demo/frontend/" + page, body["redirect_url"])
                headers = {"Authorization": "Bearer " + body["access_token"]}
                self.assertEqual(
                    200, self.client.get("/demo/mon-hoc/", headers=headers).status_code
                )
                self.assertEqual(
                    401, self.client.get("/mon-hoc/", headers=headers).status_code
                )
        self.assertEqual(
            401, self.client.get("/demo/mon-hoc/", headers=main_headers).status_code
        )
        self.assertEqual(
            200, self.client.get("/mon-hoc/", headers=main_headers).status_code
        )

    def test_password_change_does_not_revoke_other_database_session(self):
        main_headers = self.login()
        response = self.client.post(
            "/demo/auth/login",
            json={"ten_dang_nhap": "admin", "mat_khau": "DemoOnly2026!"},
        )
        self.assertEqual(200, response.status_code, response.text)
        demo_headers = {"Authorization": "Bearer " + response.json()["access_token"]}
        self.assertEqual(
            200,
            self.client.put(
                "/auth/doi-mat-khau", headers=main_headers,
                json={"mat_khau_cu": "DemoOnly2026!", "mat_khau_moi": "ChangedDemo2026!"},
            ).status_code,
        )
        self.assertEqual(
            401, self.client.get("/mon-hoc/", headers=main_headers).status_code
        )
        self.assertEqual(
            200, self.client.get("/demo/mon-hoc/", headers=demo_headers).status_code
        )

    def test_shared_demo_credentials_cannot_be_changed_or_locked(self):
        response = self.client.post(
            "/demo/auth/login",
            json={"ten_dang_nhap": "admin", "mat_khau": "DemoOnly2026!"},
        )
        self.assertEqual(200, response.status_code, response.text)
        headers = {"Authorization": "Bearer " + response.json()["access_token"]}
        self.assertEqual(
            403,
            self.client.put(
                "/demo/auth/doi-mat-khau", headers=headers,
                json={"mat_khau_cu": "DemoOnly2026!", "mat_khau_moi": "ChangedDemo2026!"},
            ).status_code,
        )
        for path, payload in (
            ("trang-thai", {"hoat_dong": False}),
            ("dat-lai-mat-khau", {"mat_khau_moi": "ChangedDemo2026!"}),
        ):
            with self.subTest(path=path):
                self.assertEqual(
                    403,
                    self.client.put(
                        "/demo/tai-khoan/ND_SV01/" + path,
                        headers=headers, json=payload,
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

    def test_courses_require_authentication(self):
        admin = self.login()
        payload = {
            "ma_mon_hoc": "MH_AUTH_TEST",
            "ten_mon_hoc": "Môn kiểm tra đăng nhập",
            "so_tin_chi": 3,
            "mo_ta": "Mô tả ban đầu",
        }
        response = self.client.post("/mon-hoc/", headers=admin, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        url = "/mon-hoc/" + payload["ma_mon_hoc"]

        requests = [
            ("GET", "/mon-hoc/", None),
            ("GET", url, None),
            (
                "POST",
                "/mon-hoc/",
                {
                    **payload,
                    "ma_mon_hoc": "MH_AUTH_NEW",
                },
            ),
            ("PUT", url, {"ten_mon_hoc": "Tên không được phép đổi"}),
            ("DELETE", url, None),
        ]
        for method, path, body in requests:
            with self.subTest(method=method, path=path):
                response = self.client.request(method, path, json=body)
                self.assertEqual(401, response.status_code, response.text)

        response = self.client.get(url, headers=admin)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(payload, response.json())
        self.assertEqual(
            [(0,)],
            self.execute(
                "SELECT count(*) FROM MON_HOC WHERE ma_mon_hoc=?",
                ("MH_AUTH_NEW",),
            ),
        )

    def test_courses_student_teacher_read_only(self):
        admin = self.login()
        payload = {
            "ma_mon_hoc": "MH_READ_ONLY",
            "ten_mon_hoc": "Môn kiểm tra phân quyền",
            "so_tin_chi": 3,
            "mo_ta": "Không được thay đổi",
        }
        response = self.client.post("/mon-hoc/", headers=admin, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        url = "/mon-hoc/" + payload["ma_mon_hoc"]

        for username in ("sv01", "gv01"):
            with self.subTest(username=username):
                headers = self.login(username)

                response = self.client.get("/mon-hoc/", headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertIsInstance(response.json(), list)
                self.assertIn(payload, response.json())

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(payload, response.json())

                forbidden_id = "MH_FORBIDDEN_" + username
                response = self.client.post(
                    "/mon-hoc/",
                    headers=headers,
                    json={**payload, "ma_mon_hoc": forbidden_id},
                )
                self.assertEqual(403, response.status_code, response.text)

                response = self.client.put(
                    url,
                    headers=headers,
                    json={"ten_mon_hoc": "Không được phép đổi"},
                )
                self.assertEqual(403, response.status_code, response.text)

                response = self.client.delete(url, headers=headers)
                self.assertEqual(403, response.status_code, response.text)

                response = self.client.get(url, headers=admin)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(payload, response.json())
                self.assertEqual(
                    [(0,)],
                    self.execute(
                        "SELECT count(*) FROM MON_HOC WHERE ma_mon_hoc=?",
                        (forbidden_id,),
                    ),
                )

    def test_course_admin_create_read_update_delete(self):
        headers = self.login()
        payload = {
            "ma_mon_hoc": "MH_ALPHA_001",
            "ten_mon_hoc": "Môn thử nghiệm",
            "so_tin_chi": 3,
            "mo_ta": "Mô tả ban đầu",
        }
        url = "/mon-hoc/" + payload["ma_mon_hoc"]

        response = self.client.post("/mon-hoc/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(payload, response.json())
        self.assertIsInstance(response.json()["ma_mon_hoc"], str)

        response = self.client.get(url, headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(payload, response.json())

        response = self.client.get("/mon-hoc/", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertIn(payload, response.json())

        expected = dict(payload)
        updates = [
            {"ten_mon_hoc": "  Tên môn đã đổi  "},
            {"so_tin_chi": 5},
            {"mo_ta": "Mô tả đã đổi"},
            {"mo_ta": None},
        ]
        for update in updates:
            with self.subTest(update=update):
                response = self.client.put(url, headers=headers, json=update)
                self.assertEqual(200, response.status_code, response.text)
                expected.update(update)
                if "ten_mon_hoc" in update:
                    expected["ten_mon_hoc"] = update["ten_mon_hoc"].strip()
                self.assertEqual(expected, response.json())

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(expected, response.json())

        self.assertEqual(
            [("MH_ALPHA_001", "Tên môn đã đổi", 5, None)],
            self.execute(
                """
                SELECT ma_mon_hoc, ten_mon_hoc, so_tin_chi, mo_ta
                FROM MON_HOC
                WHERE ma_mon_hoc=?
                """,
                (payload["ma_mon_hoc"],),
            ),
        )

        response = self.client.delete(url, headers=headers)
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)

        response = self.client.get(url, headers=headers)
        self.assertEqual(404, response.status_code, response.text)
        self.assertEqual(
            [(0,)],
            self.execute(
                "SELECT count(*) FROM MON_HOC WHERE ma_mon_hoc=?",
                (payload["ma_mon_hoc"],),
            ),
        )

    def test_course_create_trims_names_and_has_no_credit_ceiling(self):
        headers = self.login()
        response = self.client.post(
            "/mon-hoc/",
            headers=headers,
            json={
                "ma_mon_hoc": "  MH_TRIM_TEST  ",
                "ten_mon_hoc": "  Môn đã loại khoảng trắng  ",
                "so_tin_chi": 1001,
            },
        )
        self.assertEqual(201, response.status_code, response.text)
        expected = {
            "ma_mon_hoc": "MH_TRIM_TEST",
            "ten_mon_hoc": "Môn đã loại khoảng trắng",
            "so_tin_chi": 1001,
            "mo_ta": None,
        }
        self.assertEqual(expected, response.json())

        response = self.client.get("/mon-hoc/MH_TRIM_TEST", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(expected, response.json())

        response = self.client.put(
            "/mon-hoc/MH_TRIM_TEST",
            headers=headers,
            json={"so_tin_chi": 1002},
        )
        self.assertEqual(200, response.status_code, response.text)
        expected["so_tin_chi"] = 1002
        self.assertEqual(expected, response.json())

    def test_course_duplicate_id_and_write_recovery(self):
        headers = self.login()
        payload = {
            "ma_mon_hoc": "MH_DUPLICATE",
            "ten_mon_hoc": "Môn gốc",
            "so_tin_chi": 3,
            "mo_ta": "Mô tả gốc",
        }
        url = "/mon-hoc/" + payload["ma_mon_hoc"]
        response = self.client.post("/mon-hoc/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)

        response = self.client.post(
            "/mon-hoc/",
            headers=headers,
            json={
                **payload,
                "ten_mon_hoc": "Tên ghi đè không hợp lệ",
                "so_tin_chi": 9,
                "mo_ta": None,
            },
        )
        self.assertEqual(409, response.status_code, response.text)

        response = self.client.get(url, headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(payload, response.json())
        self.assertEqual(
            [("Môn gốc", 3, "Mô tả gốc")],
            self.execute(
                """
                SELECT ten_mon_hoc, so_tin_chi, mo_ta
                FROM MON_HOC
                WHERE ma_mon_hoc=?
                """,
                (payload["ma_mon_hoc"],),
            ),
        )

        recovered_payload = {**payload, "ma_mon_hoc": "MH_AFTER_DUPLICATE"}
        response = self.client.post(
            "/mon-hoc/", headers=headers, json=recovered_payload
        )
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(recovered_payload, response.json())

        response = self.client.put(
            url, headers=headers, json={"ten_mon_hoc": "Tên sau lỗi trùng mã"}
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            {**payload, "ten_mon_hoc": "Tên sau lỗi trùng mã"},
            response.json(),
        )

    def test_course_missing_id_returns_404(self):
        headers = self.login()
        url = "/mon-hoc/MH_DOES_NOT_EXIST"
        requests = [
            ("GET", None),
            ("PUT", {"ten_mon_hoc": "Tên hợp lệ"}),
            ("DELETE", None),
        ]
        for method, payload in requests:
            with self.subTest(method=method):
                response = self.client.request(
                    method, url, headers=headers, json=payload
                )
                self.assertEqual(404, response.status_code, response.text)
                self.assertEqual(
                    "Không tìm thấy môn học.", response.json()["detail"]
                )

    def test_course_string_primary_keys_are_not_coerced(self):
        headers = self.login()
        payloads = [
            {
                "ma_mon_hoc": "00123",
                "ten_mon_hoc": "Môn có mã bắt đầu bằng số không",
                "so_tin_chi": 2,
                "mo_ta": None,
            },
            {
                "ma_mon_hoc": "123",
                "ten_mon_hoc": "Môn có mã số dạng chuỗi",
                "so_tin_chi": 4,
                "mo_ta": "Môn khác",
            },
        ]
        for payload in payloads:
            response = self.client.post("/mon-hoc/", headers=headers, json=payload)
            self.assertEqual(201, response.status_code, response.text)
            self.assertEqual(payload, response.json())

        for payload in payloads:
            response = self.client.get(
                "/mon-hoc/" + payload["ma_mon_hoc"], headers=headers
            )
            self.assertEqual(200, response.status_code, response.text)
            self.assertEqual(payload, response.json())

        response = self.client.put(
            "/mon-hoc/00123", headers=headers, json={"so_tin_chi": 5}
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            {**payloads[0], "so_tin_chi": 5}, response.json()
        )

        response = self.client.get("/mon-hoc/123", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(payloads[1], response.json())

        response = self.client.delete("/mon-hoc/00123", headers=headers)
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)

        response = self.client.get("/mon-hoc/00123", headers=headers)
        self.assertEqual(404, response.status_code, response.text)

        response = self.client.get("/mon-hoc/123", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(payloads[1], response.json())

    def test_course_create_invalid_input(self):
        headers = self.login()
        valid_payload = {
            "ma_mon_hoc": "MH_INVALID_CREATE",
            "ten_mon_hoc": "Tên hợp lệ",
            "so_tin_chi": 3,
            "mo_ta": "Mô tả hợp lệ",
        }
        invalid_changes = [
            {"ma_mon_hoc": ""},
            {"ma_mon_hoc": "   "},
            {"ma_mon_hoc": None},
            {"ten_mon_hoc": ""},
            {"ten_mon_hoc": "   "},
            {"ten_mon_hoc": None},
            {"so_tin_chi": 0},
            {"so_tin_chi": -1},
            {"so_tin_chi": True},
            {"so_tin_chi": False},
            {"so_tin_chi": 3.0},
            {"so_tin_chi": 3.5},
            {"so_tin_chi": "3"},
            {"so_tin_chi": None},
            {"mo_ta": 123},
            {"ngoai_hop_dong": "Không hợp lệ"},
        ]
        for changes in invalid_changes:
            with self.subTest(changes=changes):
                response = self.client.post(
                    "/mon-hoc/",
                    headers=headers,
                    json={**valid_payload, **changes},
                )
                self.assertEqual(422, response.status_code, response.text)

        for field in ("ma_mon_hoc", "ten_mon_hoc", "so_tin_chi"):
            with self.subTest(missing_field=field):
                payload = dict(valid_payload)
                del payload[field]
                response = self.client.post(
                    "/mon-hoc/", headers=headers, json=payload
                )
                self.assertEqual(422, response.status_code, response.text)

        self.assertEqual(
            [(0,)],
            self.execute(
                "SELECT count(*) FROM MON_HOC WHERE ma_mon_hoc=?",
                (valid_payload["ma_mon_hoc"],),
            ),
        )

        response = self.client.post(
            "/mon-hoc/", headers=headers, json=valid_payload
        )
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(valid_payload, response.json())

    def test_course_update_invalid_input_preserves_data(self):
        headers = self.login()
        payload = {
            "ma_mon_hoc": "MH_INVALID_UPDATE",
            "ten_mon_hoc": "Tên ban đầu",
            "so_tin_chi": 3,
            "mo_ta": "Mô tả ban đầu",
        }
        url = "/mon-hoc/" + payload["ma_mon_hoc"]
        response = self.client.post("/mon-hoc/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)

        invalid_updates = [
            {},
            {"ten_mon_hoc": ""},
            {"ten_mon_hoc": "   "},
            {"ten_mon_hoc": None},
            {"so_tin_chi": 0},
            {"so_tin_chi": -1},
            {"so_tin_chi": True},
            {"so_tin_chi": False},
            {"so_tin_chi": 3.0},
            {"so_tin_chi": 3.5},
            {"so_tin_chi": "3"},
            {"so_tin_chi": None},
            {"mo_ta": 123},
            {"ngoai_hop_dong": "Không hợp lệ"},
            {"ten_mon_hoc": "Tên hợp lệ", "ngoai_hop_dong": True},
            {"ma_mon_hoc": payload["ma_mon_hoc"]},
            {"ma_mon_hoc": "MH_CHANGED_ID", "ten_mon_hoc": "Tên hợp lệ"},
        ]
        for update in invalid_updates:
            with self.subTest(update=update):
                response = self.client.put(url, headers=headers, json=update)
                self.assertEqual(422, response.status_code, response.text)

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(payload, response.json())

        self.assertEqual(
            [(0,)],
            self.execute(
                "SELECT count(*) FROM MON_HOC WHERE ma_mon_hoc=?",
                ("MH_CHANGED_ID",),
            ),
        )

    def test_course_delete_referenced_course_and_write_recovery(self):
        headers = self.login()
        payload = {
            "ma_mon_hoc": "MH_REFERENCED_TEST",
            "ten_mon_hoc": "Môn được lớp tham chiếu",
            "so_tin_chi": 3,
            "mo_ta": "Không được xóa khi còn lớp",
        }
        url = "/mon-hoc/" + payload["ma_mon_hoc"]
        response = self.client.post("/mon-hoc/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)

        source_classes = self.execute(
            """
            SELECT ma_lop_hoc_phan
            FROM LOP_HOC_PHAN
            ORDER BY ma_lop_hoc_phan
            LIMIT 1
            """
        )
        self.assertEqual(1, len(source_classes))
        source_class_id = source_classes[0][0]
        class_id = "LHP_MH_REFERENCE_TEST"

        self.execute(
            """
            INSERT INTO LOP_HOC_PHAN (
                ma_lop_hoc_phan,
                ma_mon_hoc,
                ma_hoc_ky,
                ma_giao_vien,
                ten_lop,
                si_so_toi_da
            )
            SELECT ?, ?, ma_hoc_ky, ma_giao_vien, ?, si_so_toi_da
            FROM LOP_HOC_PHAN
            WHERE ma_lop_hoc_phan=?
            """,
            (
                class_id,
                payload["ma_mon_hoc"],
                "Lớp kiểm tra tham chiếu môn học",
                source_class_id,
            ),
        )
        expected_reference = [(class_id, payload["ma_mon_hoc"])]
        self.assertEqual(
            expected_reference,
            self.execute(
                """
                SELECT ma_lop_hoc_phan, ma_mon_hoc
                FROM LOP_HOC_PHAN
                WHERE ma_lop_hoc_phan=?
                """,
                (class_id,),
            ),
        )

        response = self.client.delete(url, headers=headers)
        self.assertEqual(409, response.status_code, response.text)

        response = self.client.get(url, headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(payload, response.json())
        self.assertEqual(
            [(payload["ma_mon_hoc"], payload["ten_mon_hoc"], 3, payload["mo_ta"])],
            self.execute(
                """
                SELECT ma_mon_hoc, ten_mon_hoc, so_tin_chi, mo_ta
                FROM MON_HOC
                WHERE ma_mon_hoc=?
                """,
                (payload["ma_mon_hoc"],),
            ),
        )
        self.assertEqual(
            expected_reference,
            self.execute(
                """
                SELECT ma_lop_hoc_phan, ma_mon_hoc
                FROM LOP_HOC_PHAN
                WHERE ma_lop_hoc_phan=?
                """,
                (class_id,),
            ),
        )

        response = self.client.put(
            url,
            headers=headers,
            json={"ten_mon_hoc": "Tên sau lỗi khóa ngoại"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            {**payload, "ten_mon_hoc": "Tên sau lỗi khóa ngoại"},
            response.json(),
        )

        recovered_payload = {
            "ma_mon_hoc": "MH_AFTER_FK_ERROR",
            "ten_mon_hoc": "Môn tạo sau lỗi khóa ngoại",
            "so_tin_chi": 2,
            "mo_ta": None,
        }
        response = self.client.post(
            "/mon-hoc/", headers=headers, json=recovered_payload
        )
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(recovered_payload, response.json())

        response = self.client.delete(
            "/mon-hoc/" + recovered_payload["ma_mon_hoc"],
            headers=headers,
        )
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)
        self.assertEqual(
            expected_reference,
            self.execute(
                """
                SELECT ma_lop_hoc_phan, ma_mon_hoc
                FROM LOP_HOC_PHAN
                WHERE ma_lop_hoc_phan=?
                """,
                (class_id,),
            ),
        )
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

    def teacher_payload(self, suffix):
        return {
            "ma_giao_vien": "GV_TEST_" + suffix,
            "ho_ten": "Giảng viên thử nghiệm " + suffix,
            "ten_dang_nhap": "teacher_test_" + suffix.lower(),
            "mat_khau": "DemoOnly2026!",
            "email": "teacher_test_" + suffix.lower() + "@example.com",
            "so_dien_thoai": "0900000000",
            "chuyen_mon": "Chuyên môn thử nghiệm",
            "trang_thai": "DANG_CONG_TAC",
        }

    def teacher_database_state(self):
        return {
            "accounts": self.execute(
                "SELECT * FROM NGUOI_DUNG ORDER BY ma_nguoi_dung"
            ),
            "teachers": self.execute(
                "SELECT * FROM GIAO_VIEN ORDER BY ma_giao_vien"
            ),
        }

    def test_teacher_write_permissions(self):
        admin = self.login()
        payload = self.teacher_payload("PERMISSIONS")
        response = self.client.post("/giang-vien/", headers=admin, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        url = "/giang-vien/" + payload["ma_giao_vien"]
        original = self.teacher_database_state()

        for username, expected_status in (
            (None, 401),
            ("sv01", 403),
            ("gv01", 403),
        ):
            headers = {} if username is None else self.login(username)
            create_payload = self.teacher_payload(
                "DENIED_" + (username or "ANONYMOUS")
            )
            requests = [
                ("POST", "/giang-vien/", create_payload),
                ("PUT", url, {"ho_ten": "Tên không được phép đổi"}),
                ("DELETE", url, None),
            ]
            for method, path, body in requests:
                with self.subTest(username=username, method=method):
                    response = self.client.request(
                        method, path, headers=headers, json=body
                    )
                    self.assertEqual(
                        expected_status, response.status_code, response.text
                    )
                    self.assertEqual(original, self.teacher_database_state())

    def test_teacher_read_permissions(self):
        admin = self.login()
        teacher_headers = self.login("gv01")
        student_headers = self.login("sv01")

        response = self.client.get("/giang-vien/", headers=admin)
        self.assertEqual(200, response.status_code, response.text)
        self.assertIsInstance(response.json(), list)
        self.assertTrue(
            {"GV01", "GV02"}.issubset(
                {row["ma_giao_vien"] for row in response.json()}
            )
        )

        for headers in (teacher_headers, student_headers):
            response = self.client.get("/giang-vien/", headers=headers)
            self.assertEqual(403, response.status_code, response.text)

        response = self.client.get("/giang-vien/me", headers=teacher_headers)
        self.assertEqual(200, response.status_code, response.text)
        own_profile = response.json()
        self.assertEqual("GV01", own_profile["ma_giao_vien"])
        self.assertEqual("ND_GV01", own_profile["ma_nguoi_dung"])

        response = self.client.get("/giang-vien/GV01", headers=teacher_headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(own_profile, response.json())

        response = self.client.get("/giang-vien/GV02", headers=teacher_headers)
        self.assertEqual(403, response.status_code, response.text)

        for teacher_id in ("GV01", "GV02"):
            with self.subTest(teacher_id=teacher_id):
                response = self.client.get(
                    "/giang-vien/" + teacher_id, headers=student_headers
                )
                self.assertEqual(403, response.status_code, response.text)

                response = self.client.get(
                    "/giang-vien/" + teacher_id, headers=admin
                )
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(teacher_id, response.json()["ma_giao_vien"])

        for headers in (admin, student_headers):
            response = self.client.get("/giang-vien/me", headers=headers)
            self.assertEqual(404, response.status_code, response.text)
            self.assertEqual(
                "Tài khoản chưa có hồ sơ giảng viên.",
                response.json()["detail"],
            )

    def test_teacher_create_account_password_and_login(self):
        headers = self.login()
        payload = self.teacher_payload("CREATE_ALPHA")
        response = self.client.post("/giang-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        body = response.json()

        expected = {
            key: value
            for key, value in payload.items()
            if key not in {"ten_dang_nhap", "mat_khau"}
        }
        account_id = body["ma_nguoi_dung"]
        self.assertIsInstance(account_id, str)
        self.assertTrue(account_id.startswith("ND_"))
        self.assertEqual(35, len(account_id))
        self.assertEqual(
            account_id[3:],
            format(int(account_id[3:], 16), "032x"),
        )
        expected["ma_nguoi_dung"] = account_id
        self.assertEqual(expected, body)
        self.assertNotIn("mat_khau", body)
        self.assertNotIn("mat_khau_ma_hoa", body)

        accounts = self.execute(
            """
            SELECT ma_nguoi_dung, ten_dang_nhap, mat_khau_ma_hoa,
                   email, vai_tro, trang_thai
            FROM NGUOI_DUNG
            WHERE ma_nguoi_dung=?
            """,
            (account_id,),
        )
        self.assertEqual(1, len(accounts))
        account = accounts[0]
        self.assertEqual(account_id, account[0])
        self.assertEqual(payload["ten_dang_nhap"], account[1])
        self.assertNotEqual(payload["mat_khau"], account[2])
        self.assertTrue(verify_password(payload["mat_khau"], account[2]))
        self.assertEqual(payload["email"], account[3])
        self.assertEqual("GIAO_VIEN", account[4])
        self.assertEqual("HOAT_DONG", account[5])
        self.assertEqual(
            [(payload["ma_giao_vien"], account_id, payload["email"])],
            self.execute(
                """
                SELECT ma_giao_vien, ma_nguoi_dung, email
                FROM GIAO_VIEN
                WHERE ma_giao_vien=?
                """,
                (payload["ma_giao_vien"],),
            ),
        )

        response = self.client.get(
            "/giang-vien/" + payload["ma_giao_vien"], headers=headers
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(expected, response.json())

        teacher_headers = self.login(payload["ten_dang_nhap"])
        response = self.client.get("/giang-vien/me", headers=teacher_headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(expected, response.json())
        self.assertNotIn("mat_khau", response.json())
        self.assertNotIn("mat_khau_ma_hoa", response.json())

    def test_teacher_create_conflicts_are_atomic_and_recover(self):
        headers = self.login()
        original_payload = self.teacher_payload("CONFLICT_ORIGINAL")
        response = self.client.post(
            "/giang-vien/", headers=headers, json=original_payload
        )
        self.assertEqual(201, response.status_code, response.text)
        original_profile = response.json()

        cases = [
            ("ID", "ma_giao_vien"),
            ("USERNAME", "ten_dang_nhap"),
            ("EMAIL", "email"),
        ]
        for label, duplicate_field in cases:
            with self.subTest(conflict=label):
                payload = self.teacher_payload("CONFLICT_" + label)
                payload[duplicate_field] = original_payload[duplicate_field]
                before = self.teacher_database_state()

                response = self.client.post(
                    "/giang-vien/", headers=headers, json=payload
                )
                self.assertEqual(409, response.status_code, response.text)
                self.assertEqual(before, self.teacher_database_state())

                if duplicate_field != "ten_dang_nhap":
                    self.assertEqual(
                        [(0,)],
                        self.execute(
                            """
                            SELECT count(*) FROM NGUOI_DUNG
                            WHERE ten_dang_nhap=?
                            """,
                            (payload["ten_dang_nhap"],),
                        ),
                    )
                if duplicate_field != "email":
                    self.assertEqual(
                        [(0,)],
                        self.execute(
                            "SELECT count(*) FROM NGUOI_DUNG WHERE email=?",
                            (payload["email"],),
                        ),
                    )
                if duplicate_field != "ma_giao_vien":
                    self.assertEqual(
                        [(0,)],
                        self.execute(
                            """
                            SELECT count(*) FROM GIAO_VIEN
                            WHERE ma_giao_vien=?
                            """,
                            (payload["ma_giao_vien"],),
                        ),
                    )

                response = self.client.get(
                    "/giang-vien/" + original_payload["ma_giao_vien"],
                    headers=headers,
                )
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(original_profile, response.json())

                recovered = self.teacher_payload("RECOVER_" + label)
                response = self.client.post(
                    "/giang-vien/", headers=headers, json=recovered
                )
                self.assertEqual(201, response.status_code, response.text)
                self.assertEqual(
                    recovered["ma_giao_vien"], response.json()["ma_giao_vien"]
                )
                self.assertEqual(
                    [(1,)],
                    self.execute(
                        """
                        SELECT count(*)
                        FROM GIAO_VIEN AS gv
                        JOIN NGUOI_DUNG AS nd
                          ON nd.ma_nguoi_dung=gv.ma_nguoi_dung
                        WHERE gv.ma_giao_vien=? AND nd.ten_dang_nhap=?
                        """,
                        (recovered["ma_giao_vien"], recovered["ten_dang_nhap"]),
                    ),
                )

    def test_teacher_partial_update_and_email_sync(self):
        headers = self.login()
        payload = self.teacher_payload("UPDATE")
        response = self.client.post("/giang-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        expected = response.json()
        account_id = expected["ma_nguoi_dung"]
        url = "/giang-vien/" + payload["ma_giao_vien"]
        original_account = self.execute(
            """
            SELECT ma_nguoi_dung, ten_dang_nhap, mat_khau_ma_hoa,
                   email, vai_tro, trang_thai
            FROM NGUOI_DUNG WHERE ma_nguoi_dung=?
            """,
            (account_id,),
        )
        self.assertEqual(1, len(original_account))

        updates = [
            {"ho_ten": "  Tên giảng viên đã đổi  "},
            {"so_dien_thoai": "0911111111"},
            {"chuyen_mon": "Chuyên môn mới"},
            {"email": "teacher_updated@example.com"},
            {"email": None},
            {"so_dien_thoai": None},
            {"chuyen_mon": None},
            {"trang_thai": "TAM_NGHI"},
            {"trang_thai": "NGHI_VIEC"},
            {"trang_thai": "DANG_CONG_TAC"},
        ]
        for update in updates:
            with self.subTest(update=update):
                response = self.client.put(url, headers=headers, json=update)
                self.assertEqual(200, response.status_code, response.text)
                expected.update(update)
                if "ho_ten" in update:
                    expected["ho_ten"] = update["ho_ten"].strip()
                self.assertEqual(expected, response.json())

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(expected, response.json())

                self.assertEqual(
                    [
                        (
                            expected["ma_giao_vien"],
                            account_id,
                            expected["ho_ten"],
                            expected["email"],
                            expected["so_dien_thoai"],
                            expected["chuyen_mon"],
                            expected["trang_thai"],
                        )
                    ],
                    self.execute(
                        """
                        SELECT ma_giao_vien, ma_nguoi_dung, ho_ten, email,
                               so_dien_thoai, chuyen_mon, trang_thai
                        FROM GIAO_VIEN WHERE ma_giao_vien=?
                        """,
                        (payload["ma_giao_vien"],),
                    ),
                )
                expected_account = list(original_account[0])
                expected_account[3] = expected["email"]
                self.assertEqual(
                    [tuple(expected_account)],
                    self.execute(
                        """
                        SELECT ma_nguoi_dung, ten_dang_nhap, mat_khau_ma_hoa,
                               email, vai_tro, trang_thai
                        FROM NGUOI_DUNG WHERE ma_nguoi_dung=?
                        """,
                        (account_id,),
                    ),
                )

                if "trang_thai" in update:
                    teacher_headers = self.login(payload["ten_dang_nhap"])
                    response = self.client.get(
                        "/giang-vien/me", headers=teacher_headers
                    )
                    self.assertEqual(200, response.status_code, response.text)
                    self.assertEqual(expected, response.json())

    def test_teacher_duplicate_email_update_rolls_back_and_recovers(self):
        headers = self.login()
        payload = self.teacher_payload("EMAIL_SOURCE")
        other_payload = self.teacher_payload("EMAIL_OTHER")

        response = self.client.post("/giang-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        original = response.json()
        response = self.client.post(
            "/giang-vien/", headers=headers, json=other_payload
        )
        self.assertEqual(201, response.status_code, response.text)
        other_original = response.json()
        before = self.teacher_database_state()
        url = "/giang-vien/" + payload["ma_giao_vien"]

        response = self.client.put(
            url,
            headers=headers,
            json={
                "email": other_payload["email"],
                "ho_ten": "Tên không được lưu",
                "so_dien_thoai": "0999999999",
                "chuyen_mon": None,
                "trang_thai": "TAM_NGHI",
            },
        )
        self.assertEqual(409, response.status_code, response.text)
        self.assertEqual(before, self.teacher_database_state())

        for expected in (original, other_original):
            response = self.client.get(
                "/giang-vien/" + expected["ma_giao_vien"], headers=headers
            )
            self.assertEqual(200, response.status_code, response.text)
            self.assertEqual(expected, response.json())

        update = {
            "email": "teacher_recovered@example.com",
            "ho_ten": "Tên cập nhật sau lỗi",
        }
        response = self.client.put(url, headers=headers, json=update)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual({**original, **update}, response.json())
        self.assertEqual(
            [(update["email"], update["email"], update["ho_ten"])],
            self.execute(
                """
                SELECT gv.email, nd.email, gv.ho_ten
                FROM GIAO_VIEN AS gv
                JOIN NGUOI_DUNG AS nd
                  ON nd.ma_nguoi_dung=gv.ma_nguoi_dung
                WHERE gv.ma_giao_vien=?
                """,
                (payload["ma_giao_vien"],),
            ),
        )
        response = self.client.get(
            "/giang-vien/" + other_payload["ma_giao_vien"], headers=headers
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(other_original, response.json())

    def test_teacher_invalid_updates_preserve_profile_and_account(self):
        headers = self.login()
        payload = self.teacher_payload("INVALID_UPDATE")
        response = self.client.post("/giang-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        original = response.json()
        before = self.teacher_database_state()
        url = "/giang-vien/" + payload["ma_giao_vien"]

        invalid_updates = [
            {},
            {"ho_ten": ""},
            {"ho_ten": "   "},
            {"ho_ten": None},
            {"trang_thai": None},
            {"trang_thai": "KHONG_HOP_LE"},
            {"ngoai_hop_dong": True},
            {"ma_giao_vien": "GV_CHANGED"},
            {"ma_nguoi_dung": "ND_CHANGED"},
            {"ten_dang_nhap": "changed_username"},
            {"mat_khau": "ChangedDemo2026!"},
            {"vai_tro": "ADMIN"},
            {"ho_ten": "Tên hợp lệ", "vai_tro": "ADMIN"},
        ]
        for update in invalid_updates:
            with self.subTest(update=update):
                response = self.client.put(url, headers=headers, json=update)
                self.assertEqual(422, response.status_code, response.text)
                self.assertEqual(before, self.teacher_database_state())

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(original, response.json())

    def test_teacher_missing_profile_returns_404(self):
        headers = self.login()
        before = self.teacher_database_state()
        url = "/giang-vien/GV_TEST_DOES_NOT_EXIST"
        requests = [
            ("GET", None),
            ("PUT", {"ho_ten": "Tên hợp lệ"}),
            ("DELETE", None),
        ]
        for method, payload in requests:
            with self.subTest(method=method):
                response = self.client.request(
                    method, url, headers=headers, json=payload
                )
                self.assertEqual(404, response.status_code, response.text)
                self.assertEqual(
                    "Không tìm thấy giảng viên.", response.json()["detail"]
                )
                self.assertEqual(before, self.teacher_database_state())

    def test_teacher_delete_unreferenced_profile_keeps_account(self):
        headers = self.login()
        payload = self.teacher_payload("DELETE")
        response = self.client.post("/giang-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        account_id = response.json()["ma_nguoi_dung"]
        url = "/giang-vien/" + payload["ma_giao_vien"]
        account_before = self.execute(
            "SELECT * FROM NGUOI_DUNG WHERE ma_nguoi_dung=?",
            (account_id,),
        )
        self.assertEqual(1, len(account_before))
        classes_before = self.execute(
            "SELECT * FROM LOP_HOC_PHAN ORDER BY ma_lop_hoc_phan"
        )
        self.assertEqual(
            [(0,)],
            self.execute(
                "SELECT count(*) FROM LOP_HOC_PHAN WHERE ma_giao_vien=?",
                (payload["ma_giao_vien"],),
            ),
        )

        response = self.client.delete(url, headers=headers)
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)
        self.assertEqual(
            [],
            self.execute(
                "SELECT * FROM GIAO_VIEN WHERE ma_giao_vien=?",
                (payload["ma_giao_vien"],),
            ),
        )
        self.assertEqual(
            account_before,
            self.execute(
                "SELECT * FROM NGUOI_DUNG WHERE ma_nguoi_dung=?",
                (account_id,),
            ),
        )
        self.assertEqual(
            classes_before,
            self.execute("SELECT * FROM LOP_HOC_PHAN ORDER BY ma_lop_hoc_phan"),
        )

        response = self.client.get(url, headers=headers)
        self.assertEqual(404, response.status_code, response.text)

        teacher_headers = self.login(payload["ten_dang_nhap"])
        response = self.client.get("/giang-vien/me", headers=teacher_headers)
        self.assertEqual(404, response.status_code, response.text)
        self.assertEqual(
            "Tài khoản chưa có hồ sơ giảng viên.", response.json()["detail"]
        )
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

    def test_teacher_delete_referenced_profile_is_restricted(self):
        headers = self.login()
        referenced = self.execute(
            """
            SELECT gv.ma_giao_vien, gv.ma_nguoi_dung
            FROM GIAO_VIEN AS gv
            JOIN LOP_HOC_PHAN AS lhp
              ON lhp.ma_giao_vien=gv.ma_giao_vien
            ORDER BY gv.ma_giao_vien, lhp.ma_lop_hoc_phan
            LIMIT 1
            """
        )
        self.assertEqual(1, len(referenced))
        teacher_id, account_id = referenced[0]
        before = self.teacher_database_state()
        classes_before = self.execute(
            "SELECT * FROM LOP_HOC_PHAN ORDER BY ma_lop_hoc_phan"
        )
        self.assertTrue(
            self.execute(
                "SELECT ma_lop_hoc_phan FROM LOP_HOC_PHAN WHERE ma_giao_vien=?",
                (teacher_id,),
            )
        )
        account_before = self.execute(
            "SELECT * FROM NGUOI_DUNG WHERE ma_nguoi_dung=?",
            (account_id,),
        )
        self.assertEqual(1, len(account_before))

        response = self.client.delete(
            "/giang-vien/" + teacher_id, headers=headers
        )
        self.assertEqual(409, response.status_code, response.text)
        self.assertEqual(before, self.teacher_database_state())
        self.assertEqual(
            classes_before,
            self.execute("SELECT * FROM LOP_HOC_PHAN ORDER BY ma_lop_hoc_phan"),
        )
        self.assertEqual(
            account_before,
            self.execute(
                "SELECT * FROM NGUOI_DUNG WHERE ma_nguoi_dung=?",
                (account_id,),
            ),
        )
        response = self.client.get(
            "/giang-vien/" + teacher_id, headers=headers
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(teacher_id, response.json()["ma_giao_vien"])
        self.assertEqual(account_id, response.json()["ma_nguoi_dung"])
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

        payload = self.teacher_payload("AFTER_DELETE_ERROR")
        response = self.client.post("/giang-vien/", headers=headers, json=payload)
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(payload["ma_giao_vien"], response.json()["ma_giao_vien"])
        self.assertEqual(
            classes_before,
            self.execute("SELECT * FROM LOP_HOC_PHAN ORDER BY ma_lop_hoc_phan"),
        )
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))
    def p10_semester_payload(self, suffix):
        return {
            "ma_hoc_ky": "HK_P10_" + suffix,
            "ten_hoc_ky": "Học kỳ thử nghiệm " + suffix,
            "nam_hoc": "2040-2041",
            "ngay_bat_dau": "2040-01-01",
            "ngay_ket_thuc": "2040-12-31",
            "trang_thai": "DONG",
            "ngay_mo_dang_ky": "2039-12-01T08:00:00",
            "ngay_dong_dang_ky": "2039-12-31T17:00:00",
            "han_nhap_sua_diem": "2041-01-31T17:00:00",
        }

    def p10_create_semester(self, headers, suffix, **changes):
        payload = self.p10_semester_payload(suffix)
        payload.update(changes)
        response = self.client.post(
            "/hoc-ky/", headers=headers, json=payload
        )
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(payload, response.json())
        return response.json()

    def p10_class_payload(self, suffix, semester_id):
        return {
            "ma_lop_hoc_phan": "LHP_P10_" + suffix,
            "ma_mon_hoc": "MH01",
            "ma_hoc_ky": semester_id,
            "ma_giao_vien": "GV01",
            "ten_lop": "Lớp thử nghiệm " + suffix,
            "si_so_toi_da": 50,
        }

    def p10_create_class(self, headers, suffix, semester_id, **changes):
        payload = self.p10_class_payload(suffix, semester_id)
        payload.update(changes)
        response = self.client.post(
            "/lop-hoc-phan/", headers=headers, json=payload
        )
        self.assertEqual(201, response.status_code, response.text)
        self.assertEqual(payload, response.json())
        return response.json()

    def p10_create_teacher(self, headers, suffix):
        payload = self.teacher_payload("P10_" + suffix)
        response = self.client.post(
            "/giang-vien/", headers=headers, json=payload
        )
        self.assertEqual(201, response.status_code, response.text)
        return response.json()

    def p10_insert_schedule(self, suffix, class_id, room):
        schedule_id = "LH_P10_" + suffix
        self.execute(
            """
            INSERT INTO LICH_HOC (
                ma_lich_hoc,
                ma_lop_hoc_phan,
                phong_hoc,
                thu,
                gio_bat_dau,
                gio_ket_thuc,
                ngay_ap_dung_tu,
                ngay_ap_dung_den
            )
            VALUES (?, ?, ?, 2, '08:00', '10:00',
                    '2040-03-01', '2040-03-31')
            """,
            (schedule_id, class_id, room),
        )
        self.assertEqual(
            [(1,)],
            self.execute(
                "SELECT count(*) FROM LICH_HOC WHERE ma_lich_hoc=?",
                (schedule_id,),
            ),
        )
        return schedule_id

    def p10_database_state(self):
        tables = (
            "NGUOI_DUNG",
            "SINH_VIEN",
            "GIAO_VIEN",
            "MON_HOC",
            "HOC_KY",
            "LOP_HOC_PHAN",
            "LICH_HOC",
            "DANG_KY",
            "DIEM",
        )
        return {
            table: self.execute(f'SELECT * FROM "{table}" ORDER BY 1')
            for table in tables
        }

    def p10_assert_rejected(
        self, method, path, headers, expected_status, payload=None
    ):
        before = self.p10_database_state()
        response = self.client.request(
            method, path, headers=headers, json=payload
        )
        self.assertEqual(expected_status, response.status_code, response.text)
        self.assertEqual(before, self.p10_database_state())
        return response

    def test_p10_academic_authentication_and_write_permissions(self):
        admin = self.login()
        semester = self.p10_create_semester(admin, "PERMISSIONS")
        class_row = self.p10_create_class(
            admin, "PERMISSIONS", semester["ma_hoc_ky"]
        )
        semester_url = "/hoc-ky/" + semester["ma_hoc_ky"]
        class_url = "/lop-hoc-phan/" + class_row["ma_lop_hoc_phan"]

        # GET danh sách chưa đăng nhập đã có trong test_protected_endpoints.
        for path in (semester_url, class_url):
            with self.subTest(anonymous_get=path):
                self.p10_assert_rejected("GET", path, {}, 401)

        for username, expected_status in (
            (None, 401),
            ("sv01", 403),
            ("gv01", 403),
        ):
            headers = {} if username is None else self.login(username)
            suffix = "DENIED_" + (username or "ANONYMOUS")
            requests = [
                (
                    "POST",
                    "/hoc-ky/",
                    self.p10_semester_payload(suffix),
                ),
                (
                    "PUT",
                    semester_url,
                    {"ten_hoc_ky": "Tên không được phép đổi"},
                ),
                ("DELETE", semester_url, None),
                (
                    "POST",
                    "/lop-hoc-phan/",
                    self.p10_class_payload(
                        suffix, semester["ma_hoc_ky"]
                    ),
                ),
                (
                    "PUT",
                    class_url,
                    {"ten_lop": "Tên không được phép đổi"},
                ),
                ("DELETE", class_url, None),
            ]
            for method, path, payload in requests:
                with self.subTest(
                    username=username, method=method, path=path
                ):
                    self.p10_assert_rejected(
                        method, path, headers, expected_status, payload
                    )

    def test_p10_semester_crud_defaults_partial_update_and_sql_format(self):
        headers = self.login()
        payload = self.p10_semester_payload("CRUD")
        del payload["trang_thai"]

        response = self.client.post(
            "/hoc-ky/", headers=headers, json=payload
        )
        self.assertEqual(201, response.status_code, response.text)
        expected = {**payload, "trang_thai": "DONG"}
        self.assertEqual(expected, response.json())
        self.assertIsInstance(response.json()["ma_hoc_ky"], str)
        url = "/hoc-ky/" + expected["ma_hoc_ky"]

        for username in ("admin", "sv01", "gv01"):
            with self.subTest(reader=username):
                reader = self.login(username)
                response = self.client.get("/hoc-ky/", headers=reader)
                self.assertEqual(200, response.status_code, response.text)
                self.assertIn(expected, response.json())

                response = self.client.get(url, headers=reader)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(expected, response.json())

        self.assertEqual(
            [
                (
                    "2040-01-01",
                    "2040-12-31",
                    "2039-12-01 08:00:00",
                    "2039-12-31 17:00:00",
                    "2041-01-31 17:00:00",
                    "DONG",
                )
            ],
            self.execute(
                """
                SELECT ngay_bat_dau, ngay_ket_thuc,
                        ngay_mo_dang_ky, ngay_dong_dang_ky,
                        han_nhap_sua_diem, trang_thai
                FROM HOC_KY WHERE ma_hoc_ky=?
                """,
                (expected["ma_hoc_ky"],),
            ),
        )

        updates = [
            {"ten_hoc_ky": "  Học kỳ đã đổi tên  "},
            {"nam_hoc": "2040-2042"},
            {"ngay_bat_dau": "2040-02-01"},
            {"ngay_ket_thuc": "2040-11-30"},
            {"trang_thai": "MO"},
            {"ngay_mo_dang_ky": "2039-12-02T09:00:00"},
            {"ngay_dong_dang_ky": "2039-12-30T16:00:00"},
            {"han_nhap_sua_diem": "2030-01-01T00:00:00"},
        ]
        for update in updates:
            with self.subTest(update=update):
                response = self.client.put(
                    url, headers=headers, json=update
                )
                self.assertEqual(200, response.status_code, response.text)
                expected.update(update)
                if "ten_hoc_ky" in update:
                    expected["ten_hoc_ky"] = update["ten_hoc_ky"].strip()
                self.assertEqual(expected, response.json())

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(expected, response.json())

        self.assertEqual(
            [
                (
                    "2040-02-01",
                    "2040-11-30",
                    "2039-12-02 09:00:00",
                    "2039-12-30 16:00:00",
                    "2030-01-01 00:00:00",
                )
            ],
            self.execute(
                """
                SELECT ngay_bat_dau, ngay_ket_thuc,
                        ngay_mo_dang_ky, ngay_dong_dang_ky,
                        han_nhap_sua_diem
                FROM HOC_KY WHERE ma_hoc_ky=?
                """,
                (expected["ma_hoc_ky"],),
            ),
        )

        response = self.client.delete(url, headers=headers)
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)
        self.assertEqual(
            [],
            self.execute(
                "SELECT * FROM HOC_KY WHERE ma_hoc_ky=?",
                (expected["ma_hoc_ky"],),
            ),
        )
        response = self.client.get(url, headers=headers)
        self.assertEqual(404, response.status_code, response.text)

    def test_p10_semester_validation_create_and_update(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "VALIDATION")
        url = "/hoc-ky/" + semester["ma_hoc_ky"]
        create_payload = self.p10_semester_payload("INVALID_CREATE")

        invalid_changes = [
            {"ma_hoc_ky": ""},
            {"ma_hoc_ky": "   "},
            {"ten_hoc_ky": ""},
            {"ten_hoc_ky": "   "},
            {"nam_hoc": ""},
            {"nam_hoc": "   "},
            {"trang_thai": "KHONG_HOP_LE"},
            {"ngoai_hop_dong": True},
            {"ngay_bat_dau": "2040-02-30"},
            {"ngay_ket_thuc": "2040-13-01"},
        ]
        datetime_fields = (
            "ngay_mo_dang_ky",
            "ngay_dong_dang_ky",
            "han_nhap_sua_diem",
        )
        for field in datetime_fields:
            for value in (
                "2040-02-30T08:00:00",
                "2039-12-15T08:00:00+07:00",
                "2039-12-15T01:00:00Z",
                "2039-12-15T08:00:00.000001",
            ):
                invalid_changes.append({field: value})

        for changes in invalid_changes:
            with self.subTest(create=changes):
                self.p10_assert_rejected(
                    "POST",
                    "/hoc-ky/",
                    headers,
                    422,
                    {**create_payload, **changes},
                )

            if "ma_hoc_ky" not in changes:
                with self.subTest(update=changes):
                    self.p10_assert_rejected(
                        "PUT", url, headers, 422, changes
                    )

        for field in create_payload:
            with self.subTest(create_null=field):
                self.p10_assert_rejected(
                    "POST",
                    "/hoc-ky/",
                    headers,
                    422,
                    {**create_payload, field: None},
                )
            if field != "ma_hoc_ky":
                with self.subTest(update_null=field):
                    self.p10_assert_rejected(
                        "PUT", url, headers, 422, {field: None}
                    )

        for field in create_payload:
            if field == "trang_thai":
                continue
            with self.subTest(missing_create_field=field):
                incomplete = dict(create_payload)
                del incomplete[field]
                self.p10_assert_rejected(
                    "POST", "/hoc-ky/", headers, 422, incomplete
                )

        for update in (
            {},
            {"ma_hoc_ky": semester["ma_hoc_ky"]},
            {"ma_hoc_ky": "HK_CHANGED", "ten_hoc_ky": "Tên hợp lệ"},
        ):
            with self.subTest(update=update):
                self.p10_assert_rejected(
                    "PUT", url, headers, 422, update
                )

    def test_p10_semester_check_constraints_and_equal_boundaries(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "CHECK")
        url = "/hoc-ky/" + semester["ma_hoc_ky"]

        invalid_create_changes = [
            {
                "ngay_bat_dau": "2041-01-01",
                "ngay_ket_thuc": "2040-12-31",
            },
            {
                "ngay_mo_dang_ky": "2040-02-01T00:00:00",
                "ngay_dong_dang_ky": "2040-01-01T00:00:00",
            },
        ]
        for index, changes in enumerate(invalid_create_changes):
            with self.subTest(create_order=index):
                payload = self.p10_semester_payload(
                    "BAD_ORDER_" + str(index)
                )
                payload.update(changes)
                self.p10_assert_rejected(
                    "POST", "/hoc-ky/", headers, 409, payload
                )

        for update in (
            {"ngay_bat_dau": "2041-01-01"},
            {"ngay_ket_thuc": "2039-12-31"},
            {"ngay_mo_dang_ky": "2040-01-01T00:00:00"},
            {"ngay_dong_dang_ky": "2039-11-30T00:00:00"},
        ):
            with self.subTest(update_order=update):
                self.p10_assert_rejected(
                    "PUT", url, headers, 409, update
                )

        equal = self.p10_create_semester(
            headers,
            "EQUAL",
            ngay_bat_dau="2040-06-01",
            ngay_ket_thuc="2040-06-01",
            ngay_mo_dang_ky="2039-12-01T08:00:00",
            ngay_dong_dang_ky="2039-12-01T08:00:00",
            han_nhap_sua_diem="2030-01-01T00:00:00",
        )
        equal_url = "/hoc-ky/" + equal["ma_hoc_ky"]
        update = {
            "ngay_bat_dau": "2040-07-01",
            "ngay_ket_thuc": "2040-07-01",
            "ngay_mo_dang_ky": "2038-01-01T00:00:00",
            "ngay_dong_dang_ky": "2038-01-01T00:00:00",
        }
        response = self.client.put(
            equal_url, headers=headers, json=update
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual({**equal, **update}, response.json())

        response = self.client.put(
            url,
            headers=headers,
            json={"ten_hoc_ky": "Ghi hợp lệ sau lỗi CHECK"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            "Ghi hợp lệ sau lỗi CHECK", response.json()["ten_hoc_ky"]
        )

    def test_p10_semester_duplicate_missing_and_exact_string_ids(self):
        headers = self.login()
        first = self.p10_create_semester(
            headers, "STRING_FIRST", ma_hoc_ky="0001040"
        )
        second = self.p10_create_semester(
            headers, "STRING_SECOND", ma_hoc_ky="1040"
        )

        duplicate = self.p10_semester_payload("DUPLICATE")
        duplicate["ma_hoc_ky"] = first["ma_hoc_ky"]
        self.p10_assert_rejected(
            "POST", "/hoc-ky/", headers, 409, duplicate
        )

        for expected in (first, second):
            response = self.client.get(
                "/hoc-ky/" + expected["ma_hoc_ky"], headers=headers
            )
            self.assertEqual(200, response.status_code, response.text)
            self.assertEqual(expected, response.json())

        response = self.client.put(
            "/hoc-ky/0001040",
            headers=headers,
            json={"ten_hoc_ky": "Chỉ đổi mã có số không đầu"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual("0001040", response.json()["ma_hoc_ky"])

        response = self.client.get("/hoc-ky/1040", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(second, response.json())

        response = self.client.delete(
            "/hoc-ky/0001040", headers=headers
        )
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)
        response = self.client.get("/hoc-ky/1040", headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(second, response.json())

        for method, payload in (
            ("GET", None),
            ("PUT", {"ten_hoc_ky": "Tên hợp lệ"}),
            ("DELETE", None),
        ):
            with self.subTest(missing_method=method):
                response = self.p10_assert_rejected(
                    method,
                    "/hoc-ky/HK_P10_DOES_NOT_EXIST",
                    headers,
                    404,
                    payload,
                )
                self.assertEqual(
                    "Không tìm thấy học kỳ.", response.json()["detail"]
                )

    def test_p10_semester_reference_and_schedule_range_rollback(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "RANGE")
        class_row = self.p10_create_class(
            headers, "RANGE", semester["ma_hoc_ky"]
        )
        self.p10_insert_schedule(
            "RANGE", class_row["ma_lop_hoc_phan"], "P10_RANGE_ROOM"
        )
        url = "/hoc-ky/" + semester["ma_hoc_ky"]

        self.p10_assert_rejected("DELETE", url, headers, 409)

        for update in (
            {
                "ngay_bat_dau": "2040-04-01",
                "ten_hoc_ky": "Tên không được lưu",
            },
            {
                "ngay_ket_thuc": "2040-02-29",
                "ten_hoc_ky": "Tên cũng không được lưu",
            },
        ):
            with self.subTest(shrink=update):
                self.p10_assert_rejected(
                    "PUT", url, headers, 409, update
                )

        response = self.client.get(url, headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(semester, response.json())

        response = self.client.put(
            url,
            headers=headers,
            json={"ten_hoc_ky": "Tên hợp lệ sau lỗi trigger"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            "Tên hợp lệ sau lỗi trigger", response.json()["ten_hoc_ky"]
        )
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

    def test_p10_class_crud_defaults_partial_update_and_exact_ids(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "CLASS_CRUD")
        other_semester = self.p10_create_semester(
            headers, "CLASS_CRUD_OTHER"
        )
        payload = self.p10_class_payload(
            "CRUD", semester["ma_hoc_ky"]
        )
        payload["ma_lop_hoc_phan"] = "0002050"
        del payload["si_so_toi_da"]

        schedules_before = self.execute(
            "SELECT * FROM LICH_HOC ORDER BY ma_lich_hoc"
        )
        registrations_before = self.execute(
            "SELECT * FROM DANG_KY ORDER BY ma_dang_ky"
        )
        response = self.client.post(
            "/lop-hoc-phan/", headers=headers, json=payload
        )
        self.assertEqual(201, response.status_code, response.text)
        expected = {**payload, "si_so_toi_da": 50}
        self.assertEqual(expected, response.json())
        self.assertIsInstance(response.json()["ma_lop_hoc_phan"], str)
        self.assertEqual(
            schedules_before,
            self.execute("SELECT * FROM LICH_HOC ORDER BY ma_lich_hoc"),
        )
        self.assertEqual(
            registrations_before,
            self.execute("SELECT * FROM DANG_KY ORDER BY ma_dang_ky"),
        )

        other = self.p10_create_class(
            headers,
            "CRUD_OTHER",
            semester["ma_hoc_ky"],
            ma_lop_hoc_phan="2050",
        )
        url = "/lop-hoc-phan/0002050"

        for username in ("admin", "sv01", "gv01"):
            response = self.client.get(
                url, headers=self.login(username)
            )
            self.assertEqual(200, response.status_code, response.text)
            self.assertEqual(expected, response.json())

        updates = [
            {"ten_lop": "  Lớp đã đổi tên  "},
            {"ma_mon_hoc": "MH02"},
            {"ma_hoc_ky": other_semester["ma_hoc_ky"]},
            {"ma_giao_vien": "GV02"},
            {"si_so_toi_da": 1001},
        ]
        for update in updates:
            with self.subTest(update=update):
                response = self.client.put(
                    url, headers=headers, json=update
                )
                self.assertEqual(200, response.status_code, response.text)
                expected.update(update)
                if "ten_lop" in update:
                    expected["ten_lop"] = update["ten_lop"].strip()
                self.assertEqual(expected, response.json())

                response = self.client.get(url, headers=headers)
                self.assertEqual(200, response.status_code, response.text)
                self.assertEqual(expected, response.json())

        response = self.client.get(
            "/lop-hoc-phan/2050", headers=headers
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(other, response.json())

        response = self.client.delete(url, headers=headers)
        self.assertEqual(204, response.status_code, response.text)
        self.assertEqual(b"", response.content)
        self.assertEqual(
            [],
            self.execute(
                """
                SELECT * FROM LOP_HOC_PHAN
                WHERE ma_lop_hoc_phan=?
                """,
                ("0002050",),
            ),
        )
        response = self.client.get(url, headers=headers)
        self.assertEqual(404, response.status_code, response.text)

        response = self.client.get(
            "/lop-hoc-phan/2050", headers=headers
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(other, response.json())
        self.assertEqual(
            schedules_before,
            self.execute("SELECT * FROM LICH_HOC ORDER BY ma_lich_hoc"),
        )
        self.assertEqual(
            registrations_before,
            self.execute("SELECT * FROM DANG_KY ORDER BY ma_dang_ky"),
        )

    def test_p10_class_validation_create_and_update(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "CLASS_VALIDATION")
        class_row = self.p10_create_class(
            headers, "VALIDATION", semester["ma_hoc_ky"]
        )
        url = "/lop-hoc-phan/" + class_row["ma_lop_hoc_phan"]
        create_payload = self.p10_class_payload(
            "INVALID_CREATE", semester["ma_hoc_ky"]
        )
        name_fields = (
            "ma_lop_hoc_phan",
            "ma_mon_hoc",
            "ma_hoc_ky",
            "ma_giao_vien",
            "ten_lop",
        )

        invalid_changes = [{"ngoai_hop_dong": True}]
        for field in name_fields:
            invalid_changes.extend(
                [{field: ""}, {field: "   "}, {field: None}]
            )
        for value in (0, -1, True, False, 3.0, 3.5, "3", None):
            invalid_changes.append({"si_so_toi_da": value})

        for changes in invalid_changes:
            with self.subTest(create=changes):
                self.p10_assert_rejected(
                    "POST",
                    "/lop-hoc-phan/",
                    headers,
                    422,
                    {**create_payload, **changes},
                )
            if "ma_lop_hoc_phan" not in changes:
                with self.subTest(update=changes):
                    self.p10_assert_rejected(
                        "PUT", url, headers, 422, changes
                    )

        for field in name_fields:
            with self.subTest(missing_create_field=field):
                incomplete = dict(create_payload)
                del incomplete[field]
                self.p10_assert_rejected(
                    "POST", "/lop-hoc-phan/", headers, 422, incomplete
                )

        for update in (
            {},
            {"ma_lop_hoc_phan": class_row["ma_lop_hoc_phan"]},
            {
                "ma_lop_hoc_phan": "LHP_CHANGED",
                "ten_lop": "Tên hợp lệ",
            },
        ):
            with self.subTest(update=update):
                self.p10_assert_rejected(
                    "PUT", url, headers, 422, update
                )

    def test_p10_class_fk_duplicate_missing_and_write_recovery(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "CLASS_CONFLICT")
        class_row = self.p10_create_class(
            headers, "CONFLICT", semester["ma_hoc_ky"]
        )
        url = "/lop-hoc-phan/" + class_row["ma_lop_hoc_phan"]

        duplicate = {
            **class_row,
            "ten_lop": "Tên trùng không được ghi đè",
            "si_so_toi_da": 99,
        }
        self.p10_assert_rejected(
            "POST", "/lop-hoc-phan/", headers, 409, duplicate
        )

        for field, missing_id in (
            ("ma_mon_hoc", "MH_P10_MISSING"),
            ("ma_hoc_ky", "HK_P10_MISSING"),
            ("ma_giao_vien", "GV_P10_MISSING"),
        ):
            with self.subTest(missing_fk=field):
                payload = self.p10_class_payload(
                    "BAD_FK_" + field, semester["ma_hoc_ky"]
                )
                payload[field] = missing_id
                self.p10_assert_rejected(
                    "POST", "/lop-hoc-phan/", headers, 409, payload
                )
                self.p10_assert_rejected(
                    "PUT",
                    url,
                    headers,
                    409,
                    {field: missing_id, "ten_lop": "Không được lưu"},
                )

        for method, payload in (
            ("GET", None),
            ("PUT", {"ten_lop": "Tên hợp lệ"}),
            ("DELETE", None),
        ):
            with self.subTest(missing_method=method):
                response = self.p10_assert_rejected(
                    method,
                    "/lop-hoc-phan/LHP_P10_DOES_NOT_EXIST",
                    headers,
                    404,
                    payload,
                )
                self.assertEqual(
                    "Không tìm thấy lớp.", response.json()["detail"]
                )

        response = self.client.put(
            url,
            headers=headers,
            json={"ten_lop": "Ghi hợp lệ sau lỗi FK và trùng ID"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            {
                **class_row,
                "ten_lop": "Ghi hợp lệ sau lỗi FK và trùng ID",
            },
            response.json(),
        )
        self.p10_create_class(
            headers, "AFTER_CONFLICT", semester["ma_hoc_ky"]
        )

    def test_p10_class_assignment_requires_eligible_teacher(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "ELIGIBILITY")
        class_row = self.p10_create_class(
            headers, "ELIGIBILITY", semester["ma_hoc_ky"]
        )
        url = "/lop-hoc-phan/" + class_row["ma_lop_hoc_phan"]

        for label, teacher_status, account_status in (
            ("TEMPORARY_LEAVE", "TAM_NGHI", "HOAT_DONG"),
            ("LEFT", "NGHI_VIEC", "HOAT_DONG"),
            ("LOCKED", "DANG_CONG_TAC", "BI_KHOA"),
        ):
            with self.subTest(condition=label):
                teacher = self.p10_create_teacher(headers, label)
                self.execute(
                    """
                    UPDATE GIAO_VIEN SET trang_thai=?
                    WHERE ma_giao_vien=?
                    """,
                    (teacher_status, teacher["ma_giao_vien"]),
                )
                self.execute(
                    """
                    UPDATE NGUOI_DUNG SET trang_thai=?
                    WHERE ma_nguoi_dung=?
                    """,
                    (account_status, teacher["ma_nguoi_dung"]),
                )

                payload = self.p10_class_payload(
                    label, semester["ma_hoc_ky"]
                )
                payload["ma_giao_vien"] = teacher["ma_giao_vien"]
                self.p10_assert_rejected(
                    "POST", "/lop-hoc-phan/", headers, 409, payload
                )
                self.p10_assert_rejected(
                    "PUT",
                    url,
                    headers,
                    409,
                    {
                        "ma_giao_vien": teacher["ma_giao_vien"],
                        "ten_lop": "Không được lưu",
                    },
                )

                self.execute(
                    """
                    UPDATE GIAO_VIEN SET trang_thai='DANG_CONG_TAC'
                    WHERE ma_giao_vien=?
                    """,
                    (teacher["ma_giao_vien"],),
                )
                self.execute(
                    """
                    UPDATE NGUOI_DUNG SET trang_thai='HOAT_DONG'
                    WHERE ma_nguoi_dung=?
                    """,
                    (teacher["ma_nguoi_dung"],),
                )
                response = self.client.post(
                    "/lop-hoc-phan/", headers=headers, json=payload
                )
                self.assertEqual(201, response.status_code, response.text)
                self.assertEqual(payload, response.json())

    def test_p10_class_filters_preserve_teacher_scope(self):
        admin = self.login()
        student = self.login("sv01")
        teacher = self.login("gv01")
        response = self.client.get("/lop-hoc-phan/", headers=admin)
        self.assertEqual(200, response.status_code, response.text)
        all_rows = response.json()
        self.assertEqual(
            {"LHP01", "LHP02", "LHP03"},
            {row["ma_lop_hoc_phan"] for row in all_rows},
        )

        filter_names = ("ma_hoc_ky", "ma_mon_hoc", "ma_giao_vien")
        filter_values = (
            ("HK01", "MH01", "GV01"),
            ("HK01", "MH02", "GV02"),
        )
        for values in filter_values:
            for mask in range(8):
                params = {
                    name: value
                    for index, (name, value) in enumerate(
                        zip(filter_names, values, strict=True)
                    )
                    if mask & (1 << index)
                }
                for label, headers, owner_id in (
                    ("admin", admin, None),
                    ("student", student, None),
                    ("teacher", teacher, "GV01"),
                ):
                    with self.subTest(
                        reader=label, filters=params
                    ):
                        expected_ids = {
                            row["ma_lop_hoc_phan"]
                            for row in all_rows
                            if (
                                owner_id is None
                                or row["ma_giao_vien"] == owner_id
                            )
                            and all(
                                row[key] == value
                                for key, value in params.items()
                            )
                        }
                        response = self.client.get(
                            "/lop-hoc-phan/",
                            headers=headers,
                            params=params,
                        )
                        self.assertEqual(
                            200, response.status_code, response.text
                        )
                        self.assertEqual(
                            expected_ids,
                            {
                                row["ma_lop_hoc_phan"]
                                for row in response.json()
                            },
                        )

        response = self.client.get(
            "/lop-hoc-phan/LHP01", headers=teacher
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual("GV01", response.json()["ma_giao_vien"])

        self.p10_assert_rejected(
            "GET", "/lop-hoc-phan/LHP02", teacher, 403
        )
        self.p10_assert_rejected(
            "GET",
            "/lop-hoc-phan/LHP_P10_DOES_NOT_EXIST",
            teacher,
            404,
        )

        for headers in (admin, student):
            response = self.client.get(
                "/lop-hoc-phan/LHP02", headers=headers
            )
            self.assertEqual(200, response.status_code, response.text)
            self.assertEqual("LHP02", response.json()["ma_lop_hoc_phan"])

    def test_p10_class_capacity_rollback_and_exact_active_count(self):
        headers = self.login()
        active_count = self.execute(
            """
            SELECT count(*) FROM DANG_KY
            WHERE ma_lop_hoc_phan='LHP01' AND trang_thai='DANG_KY'
            """
        )[0][0]
        self.assertGreater(active_count, 1)

        # Test cũ đã kiểm tra status 409; test này bổ sung rollback
        # toàn bộ payload và biên sĩ số bằng đúng số đăng ký.
        self.p10_assert_rejected(
            "PUT",
            "/lop-hoc-phan/LHP01",
            headers,
            409,
            {
                "si_so_toi_da": active_count - 1,
                "ten_lop": "Tên không được lưu",
            },
        )

        response = self.client.get(
            "/lop-hoc-phan/LHP01", headers=headers
        )
        self.assertEqual(200, response.status_code, response.text)
        original = response.json()

        response = self.client.put(
            "/lop-hoc-phan/LHP01",
            headers=headers,
            json={
                "si_so_toi_da": active_count,
                "ten_lop": "Lớp bằng đúng số đăng ký",
            },
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            {
                **original,
                "si_so_toi_da": active_count,
                "ten_lop": "Lớp bằng đúng số đăng ký",
            },
            response.json(),
        )

    def test_p10_class_teacher_conflict_and_semester_range_rollback(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "SCHEDULE")
        first = self.p10_create_class(
            headers,
            "SCHEDULE_FIRST",
            semester["ma_hoc_ky"],
            ma_giao_vien="GV01",
        )
        second = self.p10_create_class(
            headers,
            "SCHEDULE_SECOND",
            semester["ma_hoc_ky"],
            ma_giao_vien="GV02",
        )

        # Hai lịch cùng thứ Hai, cùng giờ, cùng toàn bộ tháng 3/2040.
        # Khoảng chung chứa các ngày thứ Hai thực tế; phòng khác nhau.
        self.p10_insert_schedule(
            "FIRST", first["ma_lop_hoc_phan"], "P10_ROOM_FIRST"
        )
        self.p10_insert_schedule(
            "SECOND", second["ma_lop_hoc_phan"], "P10_ROOM_SECOND"
        )
        self.assertEqual(
            [(1,)],
            self.execute(
                """
                SELECT
                    julianday('2040-03-01')
                    + (
                        (
                            1
                            - CAST(strftime('%w', '2040-03-01') AS INTEGER)
                            + 7
                        ) % 7
                    )
                    <= julianday('2040-03-31')
                """
            ),
        )

        second_url = "/lop-hoc-phan/" + second["ma_lop_hoc_phan"]
        self.p10_assert_rejected(
            "PUT",
            second_url,
            headers,
            409,
            {
                "ma_giao_vien": "GV01",
                "ten_lop": "Tên không được lưu",
            },
        )
        response = self.client.get(second_url, headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(second, response.json())

        narrow = self.p10_create_semester(
            headers,
            "NARROW",
            ngay_bat_dau="2040-04-01",
            ngay_ket_thuc="2040-12-31",
        )
        self.p10_assert_rejected(
            "PUT",
            second_url,
            headers,
            409,
            {
                "ma_hoc_ky": narrow["ma_hoc_ky"],
                "ten_lop": "Tên cũng không được lưu",
            },
        )

        response = self.client.get(second_url, headers=headers)
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(second, response.json())

        third_teacher = self.p10_create_teacher(
            headers, "SCHEDULE_RECOVERY"
        )
        update = {
            "ma_giao_vien": third_teacher["ma_giao_vien"],
            "ten_lop": "Phân công hợp lệ sau lỗi",
        }
        response = self.client.put(
            second_url, headers=headers, json=update
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual({**second, **update}, response.json())
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

    def test_p10_class_delete_with_schedule_only_is_restricted(self):
        headers = self.login()
        semester = self.p10_create_semester(headers, "DELETE_SCHEDULE")
        class_row = self.p10_create_class(
            headers, "DELETE_SCHEDULE", semester["ma_hoc_ky"]
        )
        self.p10_insert_schedule(
            "DELETE_ONLY",
            class_row["ma_lop_hoc_phan"],
            "P10_DELETE_ROOM",
        )
        self.assertEqual(
            [(0,)],
            self.execute(
                """
                SELECT count(*) FROM DANG_KY
                WHERE ma_lop_hoc_phan=?
                """,
                (class_row["ma_lop_hoc_phan"],),
            ),
        )
        url = "/lop-hoc-phan/" + class_row["ma_lop_hoc_phan"]
        self.p10_assert_rejected("DELETE", url, headers, 409)

        response = self.client.put(
            url,
            headers=headers,
            json={"ten_lop": "Lớp vẫn cập nhật được sau lỗi xóa"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            "Lớp vẫn cập nhật được sau lỗi xóa",
            response.json()["ten_lop"],
        )
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

    def test_p10_class_delete_with_registration_only_is_restricted(self):
        headers = self.login()
        self.assertEqual(
            [("DK05", "SV02", "DANG_KY")],
            self.execute(
                """
                SELECT ma_dang_ky, ma_sinh_vien, trang_thai
                FROM DANG_KY WHERE ma_lop_hoc_phan='LHP03'
                ORDER BY ma_dang_ky
                """
            ),
        )
        self.assertEqual(
            [(0,)],
            self.execute(
                """
                SELECT count(*)
                FROM DIEM AS d
                JOIN DANG_KY AS dk ON dk.ma_dang_ky=d.ma_dang_ky
                WHERE dk.ma_lop_hoc_phan='LHP03'
                """
            ),
        )

        # Dùng đăng ký demo hiện có, không tạo đăng ký mới.
        # Seed demo đặt cửa sổ đăng ký theo giờ Việt Nam tại initialize.
        response = self.client.put(
            "/dang-ky/DK05/huy", headers=self.login("sv02")
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            [("DA_HUY",)],
            self.execute(
                "SELECT trang_thai FROM DANG_KY WHERE ma_dang_ky='DK05'"
            ),
        )

        # Không còn đăng ký hoạt động nên trigger cho phép xóa lịch.
        # Lịch sử đăng ký vẫn giữ nguyên để kiểm tra FK riêng biệt.
        self.execute(
            "DELETE FROM LICH_HOC WHERE ma_lop_hoc_phan='LHP03'"
        )
        self.assertEqual(
            [(0,)],
            self.execute(
                """
                SELECT count(*) FROM LICH_HOC
                WHERE ma_lop_hoc_phan='LHP03'
                """
            ),
        )
        self.assertEqual(
            [(1,)],
            self.execute(
                """
                SELECT count(*) FROM DANG_KY
                WHERE ma_lop_hoc_phan='LHP03'
                """
            ),
        )

        self.p10_assert_rejected(
            "DELETE", "/lop-hoc-phan/LHP03", headers, 409
        )
        self.assertEqual(
            [("DK05", "DA_HUY")],
            self.execute(
                """
                SELECT ma_dang_ky, trang_thai FROM DANG_KY
                WHERE ma_lop_hoc_phan='LHP03'
                """
            ),
        )
        self.assertEqual([], self.execute("PRAGMA foreign_key_check"))

        response = self.client.put(
            "/lop-hoc-phan/LHP03",
            headers=headers,
            json={"ten_lop": "Lớp giữ lịch sử đăng ký"},
        )
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(
            "Lớp giữ lịch sử đăng ký", response.json()["ten_lop"]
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
        self.assertEqual(200, self.client.get("/frontend/academic/app.js").status_code)


class MigrationTests(unittest.TestCase):
    def test_preserves_source_counts_and_backup(self):
        source = BASE_DIR / "core" / "legacy_academic.db"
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