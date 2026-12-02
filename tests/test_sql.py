import base64
import hashlib
import hmac
import sqlite3
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SCRIPT = (Path(__file__).resolve().parents[1] / "core" / "virtual_classroom.sql").read_text(
    encoding="utf-8-sig"
)
REG = (
    "INSERT INTO DANG_KY(ma_dang_ky,ma_sinh_vien,ma_lop_hoc_phan) "
    "VALUES('DK_TEST','SV03','LHP03')"
)
EXTRA_CLASS = "INSERT INTO LOP_HOC_PHAN VALUES('EXTRA','MH03','HK01','GV02','Extra',5,NULL)"
EXTRA_SCHEDULE = (
    "INSERT INTO LICH_HOC SELECT 'EXTRA','EXTRA','OTHER',thu,"
    "gio_bat_dau,gio_ket_thuc,ngay_ap_dung_tu,ngay_ap_dung_den "
    "FROM LICH_HOC WHERE ma_lich_hoc='LH01'"
)


def database():
    conn = sqlite3.connect(":memory:")
    conn.executescript(SCRIPT)
    return conn


class SqlChecks(unittest.TestCase):
    def setUp(self):
        self.conn = database()
        self.addCleanup(self.conn.close)

    def rejected(self, sql, message):
        before = "\n".join(self.conn.iterdump())
        with self.assertRaisesRegex(sqlite3.IntegrityError, message):
            self.conn.execute(sql)
        self.assertEqual(before, "\n".join(self.conn.iterdump()))

    def test_schema_and_seed(self):
        self.assertEqual(
            15,
            self.conn.execute(
                "SELECT count(*) FROM sqlite_master WHERE type='table'"
            ).fetchone()[0],
        )
        self.assertEqual([], self.conn.execute("PRAGMA foreign_key_check").fetchall())
        self.assertEqual(
            [("ok",)], self.conn.execute("PRAGMA integrity_check").fetchall()
        )
        self.assertEqual(
            [("D01", 8.2), ("D02", 8.15), ("D03", None)],
            self.conn.execute(
                "SELECT ma_diem,diem_tong_ket FROM DIEM ORDER BY ma_diem"
            ).fetchall(),
        )

    def test_grade_calculation(self):
        for assignments, total in [
            ("diem_tong_ket=0", 8.2),
            ("diem_bai_tap=NULL", None),
            ("diem_bai_tap=10,diem_giua_ky=10,diem_cuoi_ky=10", 10),
            ("diem_bai_tap=0,diem_giua_ky=0,diem_cuoi_ky=0", 0),
            ("diem_bai_tap=8,diem_giua_ky=7,diem_cuoi_ky=9", 8.2),
        ]:
            with self.subTest(assignments=assignments):
                self.conn.execute(f"UPDATE DIEM SET {assignments} WHERE ma_diem='D01'")
                self.assertEqual(
                    total,
                    self.conn.execute(
                        "SELECT diem_tong_ket FROM DIEM WHERE ma_diem='D01'"
                    ).fetchone()[0],
                )

    def test_demo_password_hashes(self):
        users = self.conn.execute(
            "SELECT ten_dang_nhap,mat_khau_ma_hoa FROM NGUOI_DUNG"
        ).fetchall()
        self.assertEqual(6, len(users))
        for username, encoded in users:
            with self.subTest(username=username):
                algorithm, rounds, salt, expected = encoded.split("$")
                self.assertEqual("pbkdf2_sha256", algorithm)
                for password, valid in [("DemoOnly2026!", True), ("wrong", False)]:
                    actual = hashlib.pbkdf2_hmac(
                        "sha256",
                        password.encode("utf-8"),
                        salt.encode("utf-8"),
                        int(rounds),
                        dklen=32,
                    )
                    self.assertEqual(
                        valid, hmac.compare_digest(actual, base64.b64decode(expected))
                    )

    def test_cancel_and_reactivate(self):
        original = self.conn.execute(
            "SELECT ma_dang_ky,ngay_dang_ky FROM DANG_KY WHERE ma_dang_ky='DK04'"
        ).fetchone()
        for status, count in [("DA_HUY", 1), ("DANG_KY", 2)]:
            self.conn.execute(
                "UPDATE DANG_KY SET trang_thai=? WHERE ma_dang_ky='DK04'", (status,)
            )
            self.assertEqual(
                count,
                self.conn.execute(
                    "SELECT count(*) FROM DANG_KY "
                    "WHERE ma_lop_hoc_phan='LHP02' AND trang_thai='DANG_KY'"
                ).fetchone()[0],
            )
            self.assertEqual(
                original,
                self.conn.execute(
                    "SELECT ma_dang_ky,ngay_dang_ky FROM DANG_KY WHERE ma_dang_ky='DK04'"
                ).fetchone(),
            )

    def test_inclusive_dates(self):
        self.conn.execute(
            "UPDATE LICH_HOC SET ngay_ap_dung_den=ngay_ap_dung_tu WHERE ma_lich_hoc='LH01'"
        )
        self.conn.execute("UPDATE HOC_KY SET ngay_dong_dang_ky=ngay_mo_dang_ky")
        self.conn.execute(
            "INSERT INTO HOC_KY VALUES('DAY','One day','2026','2026-10-14',"
            "'2026-10-14','DONG','2026-10-01 00:00:00','2026-10-01 00:00:00',"
            "'2026-10-15 00:00:00')"
        )

    def test_adjacent_times_and_nonoverlapping_dates(self):
        self.conn.execute(EXTRA_CLASS)
        self.conn.execute(
            EXTRA_SCHEDULE.replace("gio_bat_dau,gio_ket_thuc", "'12:00','14:00'")
        )
        self.conn.execute(
            "UPDATE LICH_HOC SET ngay_ap_dung_tu=date('now','+7 hours'),"
            "ngay_ap_dung_den=date('now','+7 hours','+10 days') WHERE ma_lich_hoc='LH01'"
        )
        self.conn.execute(
            "UPDATE LICH_HOC SET phong_hoc='A101',gio_bat_dau='08:00',gio_ket_thuc='10:00',"
            "ngay_ap_dung_tu=date('now','+7 hours','+11 days'),"
            "ngay_ap_dung_den=date('now','+7 hours','+20 days') WHERE ma_lich_hoc='EXTRA'"
        )

    def test_same_date_without_actual_matching_weekday(self):
        self.conn.execute(EXTRA_CLASS)
        self.conn.execute(
            "UPDATE LICH_HOC SET ngay_ap_dung_tu='2026-10-14',"
            "ngay_ap_dung_den='2026-10-14' WHERE ma_lich_hoc='LH01'"
        )
        self.conn.execute(EXTRA_SCHEDULE.replace("'OTHER'", "'A101'"))

    def test_delete_unreferenced(self):
        self.conn.execute("INSERT INTO MON_HOC VALUES('UNUSED','Unused',1,NULL)")
        self.conn.execute("DELETE FROM MON_HOC WHERE ma_mon_hoc='UNUSED'")

    def test_account_profile_transaction_rollback(self):
        self.conn.execute("BEGIN")
        self.conn.execute(
            "INSERT INTO NGUOI_DUNG VALUES('ROLLBACK','rollback','test_hash',"
            "NULL,'SINH_VIEN','HOAT_DONG')"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.conn.execute(
                "INSERT INTO SINH_VIEN VALUES('SV01','ROLLBACK','Bad',NULL,NULL,NULL,'DANG_HOC')"
            )
        self.conn.rollback()
        self.assertEqual(
            0,
            self.conn.execute(
                "SELECT count(*) FROM NGUOI_DUNG WHERE ma_nguoi_dung='ROLLBACK'"
            ).fetchone()[0],
        )

    def test_competing_final_seat(self):
        with tempfile.TemporaryDirectory(prefix="qlgv-sql-check-") as directory:
            filename = str(Path(directory) / "test.sqlite")
            conn = sqlite3.connect(filename)
            try:
                conn.executescript(SCRIPT)
                conn.execute(
                    "UPDATE LOP_HOC_PHAN SET si_so_toi_da=2 WHERE ma_lop_hoc_phan='LHP03'"
                )
                conn.commit()
            finally:
                conn.close()
            barrier = threading.Barrier(2)

            def compete(student):
                conn = sqlite3.connect(filename, timeout=5)
                try:
                    conn.execute("PRAGMA foreign_keys=ON")
                    conn.execute("PRAGMA recursive_triggers=ON")
                    barrier.wait(timeout=5)
                    try:
                        conn.execute("BEGIN IMMEDIATE")
                        conn.execute(
                            "INSERT INTO DANG_KY(ma_dang_ky,ma_sinh_vien,ma_lop_hoc_phan) "
                            "VALUES(?,?,'LHP03')",
                            ("RACE_" + student, student),
                        )
                        conn.commit()
                        return "accepted"
                    except sqlite3.IntegrityError as error:
                        conn.rollback()
                        self.assertIn("TG05", str(error))
                        return "rejected"
                finally:
                    conn.close()

            with ThreadPoolExecutor(max_workers=2) as pool:
                self.assertEqual(
                    ["accepted", "rejected"],
                    sorted(pool.map(compete, ["SV01", "SV03"])),
                )
            conn = sqlite3.connect(filename)
            try:
                self.assertEqual(
                    2,
                    conn.execute(
                        "SELECT count(*) FROM DANG_KY WHERE ma_lop_hoc_phan='LHP03' "
                        "AND trang_thai='DANG_KY'"
                    ).fetchone()[0],
                )
                self.assertEqual(
                    [], conn.execute("PRAGMA foreign_key_check").fetchall()
                )
            finally:
                conn.close()


CASES = [
    ("closed_semester", ["UPDATE HOC_KY SET trang_thai='DONG'"], REG, "TG01"),
    (
        "expired_window",
        [
            "UPDATE HOC_KY SET ngay_mo_dang_ky='2000-01-01 00:00:00',ngay_dong_dang_ky='2000-01-02 00:00:00'"
        ],
        REG,
        "TG01",
    ),
    (
        "future_window",
        [
            "UPDATE HOC_KY SET ngay_mo_dang_ky='2999-01-01 00:00:00',ngay_dong_dang_ky='2999-01-02 00:00:00'"
        ],
        REG,
        "TG01",
    ),
    (
        "duplicate_registration",
        [],
        REG.replace("'SV03','LHP03'", "'SV01','LHP02'"),
        "UNIQUE",
    ),
    ("full_class", [], REG.replace("'LHP03'", "'LHP01'"), "TG05"),
    (
        "capacity_decrease",
        [],
        "UPDATE LOP_HOC_PHAN SET si_so_toi_da=1 WHERE ma_lop_hoc_phan='LHP01'",
        "TG05",
    ),
    (
        "cancel_graded",
        [],
        "UPDATE DANG_KY SET trang_thai='DA_HUY' WHERE ma_dang_ky='DK01'",
        "TG01",
    ),
    (
        "cancel_closed",
        ["UPDATE HOC_KY SET trang_thai='DONG'"],
        "UPDATE DANG_KY SET trang_thai='DA_HUY' WHERE ma_dang_ky='DK04'",
        "TG01",
    ),
    (
        "inactive_student",
        ["UPDATE SINH_VIEN SET trang_thai='BAO_LUU' WHERE ma_sinh_vien='SV03'"],
        REG,
        "Sinh vien",
    ),
    (
        "locked_student",
        ["UPDATE NGUOI_DUNG SET trang_thai='BI_KHOA' WHERE ma_nguoi_dung='ND_SV03'"],
        REG,
        "Sinh vien",
    ),
    (
        "class_without_schedule",
        [EXTRA_CLASS],
        REG.replace("'LHP03'", "'EXTRA'"),
        "Lop chua",
    ),
    (
        "new_cancelled_registration",
        [],
        REG.replace("ma_lop_hoc_phan)", "ma_lop_hoc_phan,trang_thai)").replace(
            "'LHP03')", "'LHP03','DA_HUY')"
        ),
        "Dang ky moi",
    ),
    (
        "registration_identity",
        [],
        "UPDATE DANG_KY SET ma_sinh_vien='SV03' WHERE ma_dang_ky='DK05'",
        "Khong duoc doi",
    ),
    (
        "registration_date",
        [],
        "UPDATE DANG_KY SET ngay_dang_ky='2000-01-01 00:00:00' WHERE ma_dang_ky='DK05'",
        "ngay dang ky goc",
    ),
    (
        "delete_registration",
        [],
        "DELETE FROM DANG_KY WHERE ma_dang_ky='DK05'",
        "lich su",
    ),
    ("delete_grade", [], "DELETE FROM DIEM WHERE ma_diem='D01'", "lich su"),
    (
        "duplicate_grade",
        [],
        "INSERT INTO DIEM(ma_diem,ma_dang_ky) VALUES('OTHER','DK01')",
        "UNIQUE",
    ),
    (
        "grade_below_zero",
        [],
        "UPDATE DIEM SET diem_bai_tap=-1 WHERE ma_diem='D01'",
        "CHECK",
    ),
    (
        "grade_above_ten",
        [],
        "UPDATE DIEM SET diem_cuoi_ky=10.1 WHERE ma_diem='D01'",
        "CHECK",
    ),
    (
        "grade_nonnumeric",
        [],
        "UPDATE DIEM SET diem_giua_ky='bad' WHERE ma_diem='D01'",
        "CHECK",
    ),
    (
        "grade_cancelled",
        ["UPDATE DANG_KY SET trang_thai='DA_HUY' WHERE ma_dang_ky='DK04'"],
        "INSERT INTO DIEM(ma_diem,ma_dang_ky) VALUES('OTHER','DK04')",
        "Diem:",
    ),
    (
        "grade_insert_deadline",
        ["UPDATE HOC_KY SET han_nhap_sua_diem='2000-01-01 00:00:00'"],
        "INSERT INTO DIEM(ma_diem,ma_dang_ky) VALUES('OTHER','DK04')",
        "Diem:",
    ),
    (
        "grade_update_deadline",
        ["UPDATE HOC_KY SET han_nhap_sua_diem='2000-01-01 00:00:00'"],
        "UPDATE DIEM SET diem_bai_tap=6 WHERE ma_diem='D01'",
        "Diem:",
    ),
    (
        "grade_registration",
        [],
        "UPDATE DIEM SET ma_dang_ky='DK04' WHERE ma_diem='D01'",
        "Khong chuyen",
    ),
    (
        "account_role",
        [],
        "UPDATE NGUOI_DUNG SET vai_tro='ADMIN' WHERE ma_nguoi_dung='ND_SV01'",
        "Vai tro",
    ),
    (
        "profile_role",
        [],
        "INSERT INTO SINH_VIEN VALUES('NEW','ND_ADMIN','Test',NULL,NULL,NULL,'DANG_HOC')",
        "Vai tro",
    ),
    (
        "inactive_teacher",
        ["UPDATE GIAO_VIEN SET trang_thai='TAM_NGHI' WHERE ma_giao_vien='GV02'"],
        "UPDATE LOP_HOC_PHAN SET ma_giao_vien='GV02' WHERE ma_lop_hoc_phan='LHP03'",
        "Giang vien",
    ),
    (
        "locked_teacher",
        ["UPDATE NGUOI_DUNG SET trang_thai='BI_KHOA' WHERE ma_nguoi_dung='ND_GV02'"],
        "UPDATE LOP_HOC_PHAN SET ma_giao_vien='GV02' WHERE ma_lop_hoc_phan='LHP03'",
        "Giang vien",
    ),
    (
        "delete_referenced_user",
        [],
        "DELETE FROM NGUOI_DUNG WHERE ma_nguoi_dung='ND_SV01'",
        "FOREIGN KEY",
    ),
    (
        "delete_referenced_student",
        [],
        "DELETE FROM SINH_VIEN WHERE ma_sinh_vien='SV01'",
        "FOREIGN KEY",
    ),
    (
        "delete_referenced_subject",
        [],
        "DELETE FROM MON_HOC WHERE ma_mon_hoc='MH01'",
        "FOREIGN KEY",
    ),
    (
        "delete_referenced_class",
        [],
        "DELETE FROM LOP_HOC_PHAN WHERE ma_lop_hoc_phan='LHP01'",
        "FOREIGN KEY",
    ),
    (
        "missing_fk",
        [],
        "UPDATE LOP_HOC_PHAN SET ma_mon_hoc='NO_SUCH' WHERE ma_lop_hoc_phan='LHP01'",
        "FOREIGN KEY",
    ),
    ("room_insert", [EXTRA_CLASS], EXTRA_SCHEDULE.replace("'OTHER'", "'A101'"), "TG02"),
    (
        "room_update",
        [EXTRA_CLASS, EXTRA_SCHEDULE],
        "UPDATE LICH_HOC SET phong_hoc='A101' WHERE ma_lich_hoc='EXTRA'",
        "TG02",
    ),
    (
        "teacher_insert",
        [EXTRA_CLASS.replace("'GV02'", "'GV01'")],
        EXTRA_SCHEDULE,
        "TG03",
    ),
    (
        "teacher_update",
        [
            EXTRA_CLASS.replace("'GV02'", "'GV01'"),
            EXTRA_SCHEDULE.replace("gio_bat_dau,gio_ket_thuc", "'12:00','14:00'"),
        ],
        "UPDATE LICH_HOC SET gio_bat_dau='09:00' WHERE ma_lich_hoc='EXTRA'",
        "TG03",
    ),
    (
        "teacher_reassign",
        [EXTRA_CLASS, EXTRA_SCHEDULE],
        "UPDATE LOP_HOC_PHAN SET ma_giao_vien='GV01' WHERE ma_lop_hoc_phan='EXTRA'",
        "TG03",
    ),
    (
        "student_registration_collision",
        [
            "UPDATE LICH_HOC SET thu=3,gio_bat_dau='09:00',gio_ket_thuc='11:00' WHERE ma_lich_hoc='LH03'"
        ],
        REG,
        "TG04",
    ),
    (
        "student_schedule_update",
        [],
        "UPDATE LICH_HOC SET thu=2 WHERE ma_lich_hoc='LH02'",
        "TG04",
    ),
    (
        "student_schedule_insert",
        [],
        EXTRA_SCHEDULE.replace("'EXTRA','EXTRA'", "'EXTRA','LHP02'"),
        "TG04",
    ),
    (
        "schedule_outside_semester",
        [],
        "UPDATE LICH_HOC SET ngay_ap_dung_den='2999-12-31' WHERE ma_lich_hoc='LH01'",
        "ngoai",
    ),
    (
        "semester_shrink",
        [],
        "UPDATE HOC_KY SET ngay_ket_thuc=date(ngay_ket_thuc,'-1 day')",
        "ngoai",
    ),
    (
        "class_change_semester",
        [
            "INSERT INTO HOC_KY SELECT 'SHORT',ten_hoc_ky,nam_hoc,ngay_bat_dau,date(ngay_ket_thuc,'-1 day'),trang_thai,ngay_mo_dang_ky,ngay_dong_dang_ky,han_nhap_sua_diem FROM HOC_KY WHERE ma_hoc_ky='HK01'"
        ],
        "UPDATE LOP_HOC_PHAN SET ma_hoc_ky='SHORT' WHERE ma_lop_hoc_phan='LHP01'",
        "ngoai",
    ),
    (
        "delete_last_schedule",
        [],
        "DELETE FROM LICH_HOC WHERE ma_lich_hoc='LH01'",
        "lich cuoi",
    ),
    (
        "move_last_schedule",
        [],
        "UPDATE LICH_HOC SET ma_lop_hoc_phan='LHP03' WHERE ma_lich_hoc='LH01'",
        "lich cuoi",
    ),
    (
        "invalid_date",
        [],
        "UPDATE SINH_VIEN SET ngay_sinh='2005-02-30' WHERE ma_sinh_vien='SV01'",
        "CHECK",
    ),
    (
        "invalid_clock",
        [],
        "UPDATE LICH_HOC SET gio_bat_dau='24:00' WHERE ma_lich_hoc='LH01'",
        "CHECK",
    ),
    (
        "invalid_weekday",
        [],
        "UPDATE LICH_HOC SET thu=9 WHERE ma_lich_hoc='LH01'",
        "CHECK",
    ),
    ("empty_semester_name", [], "UPDATE HOC_KY SET ten_hoc_ky='   '", "CHECK"),
    ("empty_school_year", [], "UPDATE HOC_KY SET nam_hoc='   '", "CHECK"),
    (
        "invalid_account_status",
        [],
        "UPDATE NGUOI_DUNG SET trang_thai='INVALID'",
        "CHECK",
    ),
    ("zero_credits", [], "UPDATE MON_HOC SET so_tin_chi=0", "CHECK"),
    (
        "reactivate_closed",
        [
            "UPDATE DANG_KY SET trang_thai='DA_HUY' WHERE ma_dang_ky='DK04'",
            "UPDATE HOC_KY SET trang_thai='DONG'",
        ],
        "UPDATE DANG_KY SET trang_thai='DANG_KY' WHERE ma_dang_ky='DK04'",
        "TG01",
    ),
    (
        "reactivate_full",
        [
            "UPDATE DANG_KY SET trang_thai='DA_HUY' WHERE ma_dang_ky='DK04'",
            "UPDATE LOP_HOC_PHAN SET si_so_toi_da=1 WHERE ma_lop_hoc_phan='LHP02'",
        ],
        "UPDATE DANG_KY SET trang_thai='DANG_KY' WHERE ma_dang_ky='DK04'",
        "TG05",
    ),
    (
        "reactivate_collision",
        [
            REG,
            "UPDATE DANG_KY SET trang_thai='DA_HUY' WHERE ma_dang_ky='DK_TEST'",
            "UPDATE LICH_HOC SET thu=3,gio_bat_dau='09:00',gio_ket_thuc='11:00' WHERE ma_lich_hoc='LH03'",
        ],
        "UPDATE DANG_KY SET trang_thai='DANG_KY' WHERE ma_dang_ky='DK_TEST'",
        "TG04",
    ),
]


def make_case(setup, sql, message):
    def test(self):
        for statement in setup:
            self.conn.execute(statement)
        self.rejected(sql, message)

    return test


for name, setup, sql, message in CASES:
    setattr(SqlChecks, "test_" + name, make_case(setup, sql, message))


if __name__ == "__main__":
    unittest.main(verbosity=2)
