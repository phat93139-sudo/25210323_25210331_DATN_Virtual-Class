PRAGMA foreign_keys = ON;

PRAGMA recursive_triggers = ON;

PRAGMA busy_timeout = 5000;

BEGIN IMMEDIATE;

CREATE TABLE NGUOI_DUNG (
 ma_nguoi_dung TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_nguoi_dung)) > 0),
 ten_dang_nhap TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(ten_dang_nhap)) > 0),
 mat_khau_ma_hoa TEXT NOT NULL CHECK(length(trim(mat_khau_ma_hoa)) > 0),
 email TEXT COLLATE NOCASE UNIQUE CHECK(email IS NULL OR length(trim(email)) > 0),
 vai_tro TEXT NOT NULL CHECK(vai_tro IN ('GIAO_VIEN','SINH_VIEN')),
 trang_thai TEXT NOT NULL DEFAULT 'HOAT_DONG' CHECK(trang_thai IN ('HOAT_DONG','BI_KHOA'))
);

CREATE TABLE SINH_VIEN (
 ma_sinh_vien TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_sinh_vien)) > 0), ma_nguoi_dung TEXT NOT NULL UNIQUE,
 ho_ten TEXT NOT NULL CHECK(length(trim(ho_ten)) > 0),
 ngay_sinh TEXT CHECK (ngay_sinh IS NULL OR (length(ngay_sinh) = 10 AND ngay_sinh GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(ngay_sinh, '+0 days') IS NOT NULL AND date(ngay_sinh, '+0 days') = ngay_sinh)), so_dien_thoai TEXT, dia_chi TEXT,
 trang_thai TEXT NOT NULL DEFAULT 'DANG_HOC' CHECK(trang_thai IN ('DANG_HOC','BAO_LUU','TOT_NGHIEP','THOI_HOC')),
 FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE GIAO_VIEN (
 ma_giao_vien TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_giao_vien)) > 0), ma_nguoi_dung TEXT NOT NULL UNIQUE,
 ho_ten TEXT NOT NULL CHECK(length(trim(ho_ten)) > 0), email TEXT, so_dien_thoai TEXT, chuyen_mon TEXT,
 trang_thai TEXT NOT NULL DEFAULT 'DANG_CONG_TAC' CHECK(trang_thai IN ('DANG_CONG_TAC','TAM_NGHI','NGHI_VIEC')),
 FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE LOP(
 ma_lop TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_lop)) > 0),
 ten_lop TEXT NOT NULL CHECK (length(trim(ten_lop)) > 0),
 ma_giao_vien TEXT NOT NULL,
 ma_moi TEXT NOT NULL UNIQUE CHECK (length(ma_moi) = 6),
 tao_luc TEXT NOT NULL DEFAULT (datetime('now', '+7 hours')) CHECK (length(tao_luc) = 19 AND datetime(tao_luc, '+0 seconds') = tao_luc),
 FOREIGN KEY (ma_giao_vien) REFERENCES GIAO_VIEN(ma_giao_vien) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE THANH_VIEN_LOP(
 ma_lop TEXT NOT NULL,
 ma_sinh_vien TEXT NOT NULL,
 tham_gia_luc TEXT NOT NULL DEFAULT (datetime('now', '+7 hours')) CHECK (length(tham_gia_luc) = 19 AND datetime(tham_gia_luc, '+0 seconds') = tham_gia_luc),
 PRIMARY KEY(ma_lop, ma_sinh_vien),
 FOREIGN KEY (ma_lop) REFERENCES LOP(ma_lop) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_sinh_vien) REFERENCES SINH_VIEN(ma_sinh_vien) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE INDEX IX_LOP_ma_giao_vien ON LOP(ma_giao_vien);

CREATE INDEX IX_THANH_VIEN_LOP_ma_sinh_vien ON THANH_VIEN_LOP(ma_sinh_vien);

CREATE TRIGGER TG_PK_NGUOI_DUNG
BEFORE UPDATE OF ma_nguoi_dung ON NGUOI_DUNG
FOR EACH ROW
WHEN NEW.ma_nguoi_dung IS NOT OLD.ma_nguoi_dung
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_SINH_VIEN
BEFORE UPDATE OF ma_sinh_vien ON SINH_VIEN
FOR EACH ROW
WHEN NEW.ma_sinh_vien IS NOT OLD.ma_sinh_vien
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_GIAO_VIEN
BEFORE UPDATE OF ma_giao_vien ON GIAO_VIEN
FOR EACH ROW
WHEN NEW.ma_giao_vien IS NOT OLD.ma_giao_vien
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_ROLE_SINH_VIEN_INSERT
BEFORE INSERT ON SINH_VIEN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Vai tro tai khoan khong khop ho so.') WHERE NOT EXISTS(SELECT 1 FROM NGUOI_DUNG WHERE ma_nguoi_dung=NEW.ma_nguoi_dung AND vai_tro='SINH_VIEN'); SELECT RAISE(ABORT, 'Tai khoan da gan loai ho so khac.') WHERE EXISTS(SELECT 1 FROM GIAO_VIEN WHERE ma_nguoi_dung=NEW.ma_nguoi_dung);
END;

CREATE TRIGGER TG_ROLE_SINH_VIEN_UPDATE
BEFORE UPDATE OF ma_nguoi_dung ON SINH_VIEN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Vai tro tai khoan khong khop ho so.') WHERE NOT EXISTS(SELECT 1 FROM NGUOI_DUNG WHERE ma_nguoi_dung=NEW.ma_nguoi_dung AND vai_tro='SINH_VIEN'); SELECT RAISE(ABORT, 'Tai khoan da gan loai ho so khac.') WHERE EXISTS(SELECT 1 FROM GIAO_VIEN WHERE ma_nguoi_dung=NEW.ma_nguoi_dung);
END;

CREATE TRIGGER TG_ROLE_GIAO_VIEN_INSERT
BEFORE INSERT ON GIAO_VIEN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Vai tro tai khoan khong khop ho so.') WHERE NOT EXISTS(SELECT 1 FROM NGUOI_DUNG WHERE ma_nguoi_dung=NEW.ma_nguoi_dung AND vai_tro='GIAO_VIEN'); SELECT RAISE(ABORT, 'Tai khoan da gan loai ho so khac.') WHERE EXISTS(SELECT 1 FROM SINH_VIEN WHERE ma_nguoi_dung=NEW.ma_nguoi_dung);
END;

CREATE TRIGGER TG_ROLE_GIAO_VIEN_UPDATE
BEFORE UPDATE OF ma_nguoi_dung ON GIAO_VIEN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Vai tro tai khoan khong khop ho so.') WHERE NOT EXISTS(SELECT 1 FROM NGUOI_DUNG WHERE ma_nguoi_dung=NEW.ma_nguoi_dung AND vai_tro='GIAO_VIEN'); SELECT RAISE(ABORT, 'Tai khoan da gan loai ho so khac.') WHERE EXISTS(SELECT 1 FROM SINH_VIEN WHERE ma_nguoi_dung=NEW.ma_nguoi_dung);
END;

CREATE TRIGGER TG_ROLE_NGUOI_DUNG
BEFORE UPDATE OF vai_tro ON NGUOI_DUNG
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Vai tro moi khong khop ho so.') WHERE (NEW.vai_tro <> 'SINH_VIEN' AND EXISTS(SELECT 1 FROM SINH_VIEN WHERE ma_nguoi_dung=NEW.ma_nguoi_dung)) OR (NEW.vai_tro <> 'GIAO_VIEN' AND EXISTS(SELECT 1 FROM GIAO_VIEN WHERE ma_nguoi_dung=NEW.ma_nguoi_dung));
END;

-- ===================== LOP HOC AO (Virtual Classroom) =====================
-- Chi luu du lieu can giu lai. Trang thai thay doi lien tuc (gio tay, micro,
-- animation, camera, ket noi) nam o server realtime, khong ghi vao day.
-- Gia tri mau_nhan_vat / kieu_toc khop id trong assets/3d/manifest.json.

CREATE TABLE BUOI_HOC_TRUC_TUYEN (
 ma_buoi TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_buoi)) > 0),
 ma_lop TEXT NOT NULL,
 nguoi_mo TEXT NOT NULL,
 trang_thai TEXT NOT NULL DEFAULT 'CHO' CHECK(trang_thai IN ('CHO','DANG_DIEN_RA','KET_THUC')),
 tao_luc TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(tao_luc) = 19 AND datetime(tao_luc, '+0 seconds') = tao_luc),
 bat_dau TEXT CHECK (bat_dau IS NULL OR (length(bat_dau) = 19 AND datetime(bat_dau, '+0 seconds') = bat_dau)),
 ket_thuc TEXT CHECK (ket_thuc IS NULL OR (length(ket_thuc) = 19 AND datetime(ket_thuc, '+0 seconds') = ket_thuc)),
 CHECK(trang_thai <> 'DANG_DIEN_RA' OR bat_dau IS NOT NULL),
 CHECK(trang_thai <> 'KET_THUC' OR ket_thuc IS NOT NULL),
 CHECK(bat_dau IS NULL OR ket_thuc IS NULL OR bat_dau <= ket_thuc),
 FOREIGN KEY (ma_lop) REFERENCES LOP(ma_lop) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (nguoi_mo) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE THAM_GIA_BUOI (
 ma_tham_gia TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_tham_gia)) > 0),
 ma_buoi TEXT NOT NULL,
 ma_nguoi_dung TEXT NOT NULL,
 so_ghe INTEGER CHECK(so_ghe IS NULL OR (typeof(so_ghe) = 'integer' AND so_ghe BETWEEN 1 AND 30)),
 vao_luc TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(vao_luc) = 19 AND datetime(vao_luc, '+0 seconds') = vao_luc),
 roi_luc TEXT CHECK (roi_luc IS NULL OR (length(roi_luc) = 19 AND datetime(roi_luc, '+0 seconds') = roi_luc)),
 CHECK(roi_luc IS NULL OR vao_luc <= roi_luc),
 FOREIGN KEY (ma_buoi) REFERENCES BUOI_HOC_TRUC_TUYEN(ma_buoi) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE AVATAR (
 ma_nguoi_dung TEXT PRIMARY KEY NOT NULL,
 mau_nhan_vat TEXT NOT NULL CHECK(mau_nhan_vat IN ('student_base','student_female','teacher')),
 kieu_toc TEXT CHECK(kieu_toc IS NULL OR kieu_toc IN ('hair_bob','hair_curly','hair_curtaintwopart','hair_layered','hair_long','hair_maleshort','hair_malesidepart','hair_ponytail','hair_short','hair_shoulder','hair_sidebangs','hair_slickback','hair_straightbangs','hair_twintails')),
 mau_toc TEXT NOT NULL DEFAULT '#3B2A20' CHECK (length(mau_toc) = 7 AND mau_toc GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
 deo_kinh INTEGER NOT NULL DEFAULT 0 CHECK(typeof(deo_kinh) = 'integer' AND deo_kinh IN (0,1)),
 cap_nhat_luc TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(cap_nhat_luc) = 19 AND datetime(cap_nhat_luc, '+0 seconds') = cap_nhat_luc),
 FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE PHONG_NHOM (
 ma_phong TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_phong)) > 0),
 ma_buoi TEXT NOT NULL,
 ten_phong TEXT NOT NULL CHECK(length(trim(ten_phong)) > 0),
 mau_nhom TEXT NOT NULL CHECK (length(mau_nhom) = 7 AND mau_nhom GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
 ma_nhom_truong TEXT,
 thoi_luong_phut INTEGER CHECK(thoi_luong_phut IS NULL OR (typeof(thoi_luong_phut) = 'integer' AND thoi_luong_phut BETWEEN 1 AND 240)),
 trang_thai TEXT NOT NULL DEFAULT 'MO' CHECK(trang_thai IN ('MO','DONG')),
 tao_luc TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(tao_luc) = 19 AND datetime(tao_luc, '+0 seconds') = tao_luc),
 dong_luc TEXT CHECK (dong_luc IS NULL OR (length(dong_luc) = 19 AND datetime(dong_luc, '+0 seconds') = dong_luc)),
 CHECK(trang_thai = 'MO' OR dong_luc IS NOT NULL),
 UNIQUE(ma_buoi, ten_phong),
 FOREIGN KEY (ma_buoi) REFERENCES BUOI_HOC_TRUC_TUYEN(ma_buoi) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_nhom_truong) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE THANH_VIEN_NHOM (
 ma_phong TEXT NOT NULL,
 ma_nguoi_dung TEXT NOT NULL,
 so_ghe INTEGER CHECK(so_ghe IS NULL OR (typeof(so_ghe) = 'integer' AND so_ghe BETWEEN 1 AND 6)),
 PRIMARY KEY (ma_phong, ma_nguoi_dung),
 UNIQUE(ma_phong, so_ghe),
 FOREIGN KEY (ma_phong) REFERENCES PHONG_NHOM(ma_phong) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE TIN_NHAN (
 ma_tin_nhan TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_tin_nhan)) > 0),
 ma_buoi TEXT NOT NULL,
 ma_phong TEXT,
 ma_nguoi_gui TEXT NOT NULL,
 noi_dung TEXT NOT NULL CHECK(length(trim(noi_dung)) > 0 AND length(noi_dung) <= 2000),
 gui_luc TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(gui_luc) = 19 AND datetime(gui_luc, '+0 seconds') = gui_luc),
 FOREIGN KEY (ma_buoi) REFERENCES BUOI_HOC_TRUC_TUYEN(ma_buoi) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_phong) REFERENCES PHONG_NHOM(ma_phong) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_nguoi_gui) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE UNIQUE INDEX UX_BUOI_DANG_MO ON BUOI_HOC_TRUC_TUYEN(ma_lop) WHERE trang_thai <> 'KET_THUC';

CREATE INDEX IX_BUOI_ma_lop ON BUOI_HOC_TRUC_TUYEN(ma_lop, tao_luc);

CREATE UNIQUE INDEX UX_THAM_GIA_DANG_O ON THAM_GIA_BUOI(ma_buoi, ma_nguoi_dung) WHERE roi_luc IS NULL;

CREATE UNIQUE INDEX UX_THAM_GIA_GHE ON THAM_GIA_BUOI(ma_buoi, so_ghe) WHERE roi_luc IS NULL AND so_ghe IS NOT NULL;

CREATE INDEX IX_THAM_GIA_ma_nguoi_dung ON THAM_GIA_BUOI(ma_nguoi_dung);

CREATE INDEX IX_PHONG_NHOM_ma_buoi ON PHONG_NHOM(ma_buoi);

CREATE INDEX IX_THANH_VIEN_NHOM_ma_nguoi_dung ON THANH_VIEN_NHOM(ma_nguoi_dung);

CREATE INDEX IX_TIN_NHAN_kenh ON TIN_NHAN(ma_buoi, ma_phong, gui_luc);

-- Du lieu duoi day chi danh cho demo/kiem thu, khong dung lam tai khoan production.
-- Hash mau co dang pbkdf2_sha256$iterations$salt$base64_digest.
-- Tai khoan: gv01, gv02, sv01, sv02, sv03. Mat khau DEMO: DemoOnly2026!
-- PBKDF2-HMAC-SHA256, 600000 vong, dklen=32; password va chuoi salt ma hoa UTF-8.
-- Salt la chuoi hien thi (khong hex-decode); digest ma hoa Base64 chuan.
-- Backend phai verify hash theo quy uoc nay (so sanh constant-time), khong so
-- sanh truc tiep hash voi mat khau nhu backend cu. Doi mat khau khi trien khai.
INSERT INTO NGUOI_DUNG VALUES ('ND_GV01','gv01','pbkdf2_sha256$600000$7e517719af963014bca46671$sEmPnJgv38QO2JFGaAZ3WyMwhssfmQfxNhFI/oCP024=','gv01@example.test','GIAO_VIEN','HOAT_DONG');

INSERT INTO NGUOI_DUNG VALUES ('ND_GV02','gv02','pbkdf2_sha256$600000$bff9c1339abd0a97328a7171$N6oIXd/lwBJQaoSnIv6mPL3SeLfpuspurHu/5RYvvnQ=','gv02@example.test','GIAO_VIEN','HOAT_DONG');

INSERT INTO NGUOI_DUNG VALUES ('ND_SV01','sv01','pbkdf2_sha256$600000$ba68a03132a542a67ebb3b82$KenUJ0k9pNWJXMMwZUdLn3uWzk4+SD/YQZZ+XS1PJco=','sv01@example.test','SINH_VIEN','HOAT_DONG');

INSERT INTO NGUOI_DUNG VALUES ('ND_SV02','sv02','pbkdf2_sha256$600000$b453cb13df19f560c34677bd$I8U5dqwZjVJwth0+N6bcIF12dgikwt28YOgUJuxBNFc=','sv02@example.test','SINH_VIEN','HOAT_DONG');

INSERT INTO NGUOI_DUNG VALUES ('ND_SV03','sv03','pbkdf2_sha256$600000$70e5834a341e1f3f59776a1d$LU6vjPB1loFjO45BQO80MoBDoiBthCUeEdZ47HXJBGo=','sv03@example.test','SINH_VIEN','HOAT_DONG');

INSERT INTO GIAO_VIEN VALUES
 ('GV01','ND_GV01','Giảng viên mẫu 01','gv01@example.test','0900000001','Cơ sở dữ liệu','DANG_CONG_TAC'),
 ('GV02','ND_GV02','Giảng viên mẫu 02','gv02@example.test','0900000002','Lập trình','DANG_CONG_TAC');
INSERT INTO SINH_VIEN VALUES
 ('SV01','ND_SV01','Sinh viên mẫu 01','2005-01-10','0900000011','Địa chỉ mẫu 01','DANG_HOC'),
 ('SV02','ND_SV02','Sinh viên mẫu 02','2005-02-20','0900000012','Địa chỉ mẫu 02','DANG_HOC'),
 ('SV03','ND_SV03','Sinh viên mẫu 03','2005-03-15','0900000013','Địa chỉ mẫu 03','DANG_HOC');
INSERT INTO LOP(ma_lop,ten_lop,ma_giao_vien,ma_moi) VALUES
 ('LOP01','Cơ sở dữ liệu','GV01','CSDL01'),
 ('LOP02','Lập trình Python','GV02','PYTH02');
INSERT INTO THANH_VIEN_LOP(ma_lop,ma_sinh_vien) VALUES
 ('LOP01','SV01'),('LOP01','SV02'),('LOP02','SV01'),('LOP02','SV03');
COMMIT;
PRAGMA foreign_key_check;
PRAGMA integrity_check;
