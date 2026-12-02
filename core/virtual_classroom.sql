PRAGMA foreign_keys = ON;

PRAGMA recursive_triggers = ON;

PRAGMA busy_timeout = 5000;

BEGIN IMMEDIATE;

CREATE TABLE NGUOI_DUNG (
 ma_nguoi_dung TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_nguoi_dung)) > 0),
 ten_dang_nhap TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(ten_dang_nhap)) > 0),
 mat_khau_ma_hoa TEXT NOT NULL CHECK(length(trim(mat_khau_ma_hoa)) > 0),
 email TEXT COLLATE NOCASE UNIQUE CHECK(email IS NULL OR length(trim(email)) > 0),
 vai_tro TEXT NOT NULL CHECK(vai_tro IN ('ADMIN','QUAN_LY','GIAO_VIEN','SINH_VIEN')),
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

CREATE TABLE MON_HOC (
 ma_mon_hoc TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_mon_hoc)) > 0), ten_mon_hoc TEXT NOT NULL CHECK(length(trim(ten_mon_hoc)) > 0),
 so_tin_chi INTEGER NOT NULL CHECK(typeof(so_tin_chi) = 'integer' AND so_tin_chi > 0), mo_ta TEXT
);

CREATE TABLE HOC_KY (
 ma_hoc_ky TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_hoc_ky)) > 0),
 ten_hoc_ky TEXT NOT NULL CHECK(length(trim(ten_hoc_ky)) > 0),
 nam_hoc TEXT NOT NULL CHECK(length(trim(nam_hoc)) > 0),
 ngay_bat_dau TEXT NOT NULL CHECK (length(ngay_bat_dau) = 10 AND ngay_bat_dau GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(ngay_bat_dau, '+0 days') IS NOT NULL AND date(ngay_bat_dau, '+0 days') = ngay_bat_dau),
 ngay_ket_thuc TEXT NOT NULL CHECK (length(ngay_ket_thuc) = 10 AND ngay_ket_thuc GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(ngay_ket_thuc, '+0 days') IS NOT NULL AND date(ngay_ket_thuc, '+0 days') = ngay_ket_thuc),
 trang_thai TEXT NOT NULL DEFAULT 'DONG' CHECK(trang_thai IN ('MO','DONG')),
 ngay_mo_dang_ky TEXT NOT NULL CHECK (length(ngay_mo_dang_ky) = 19 AND datetime(ngay_mo_dang_ky, '+0 seconds') IS NOT NULL AND datetime(ngay_mo_dang_ky, '+0 seconds') = ngay_mo_dang_ky),
 ngay_dong_dang_ky TEXT NOT NULL CHECK (length(ngay_dong_dang_ky) = 19 AND datetime(ngay_dong_dang_ky, '+0 seconds') IS NOT NULL AND datetime(ngay_dong_dang_ky, '+0 seconds') = ngay_dong_dang_ky),
 han_nhap_sua_diem TEXT NOT NULL CHECK (length(han_nhap_sua_diem) = 19 AND datetime(han_nhap_sua_diem, '+0 seconds') IS NOT NULL AND datetime(han_nhap_sua_diem, '+0 seconds') = han_nhap_sua_diem),
 CHECK(ngay_bat_dau <= ngay_ket_thuc), CHECK(ngay_mo_dang_ky <= ngay_dong_dang_ky)
);

CREATE TABLE LOP_HOC_PHAN (
 ma_lop_hoc_phan TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_lop_hoc_phan)) > 0), ma_mon_hoc TEXT NOT NULL, ma_hoc_ky TEXT NOT NULL, ma_giao_vien TEXT NOT NULL,
 ten_lop TEXT NOT NULL CHECK(length(trim(ten_lop)) > 0),
 si_so_toi_da INTEGER NOT NULL DEFAULT 50 CHECK(typeof(si_so_toi_da) = 'integer' AND si_so_toi_da > 0),
 ma_lop_truong TEXT,
 FOREIGN KEY (ma_mon_hoc) REFERENCES MON_HOC(ma_mon_hoc) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_hoc_ky) REFERENCES HOC_KY(ma_hoc_ky) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_giao_vien) REFERENCES GIAO_VIEN(ma_giao_vien) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_lop_truong) REFERENCES SINH_VIEN(ma_sinh_vien) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE LICH_HOC (
 ma_lich_hoc TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_lich_hoc)) > 0), ma_lop_hoc_phan TEXT NOT NULL,
 phong_hoc TEXT NOT NULL COLLATE NOCASE CHECK(length(trim(phong_hoc)) > 0 AND phong_hoc = trim(phong_hoc)),
 thu INTEGER NOT NULL CHECK(typeof(thu) = 'integer' AND thu BETWEEN 2 AND 8),
 gio_bat_dau TEXT NOT NULL CHECK(length(gio_bat_dau) = 5 AND gio_bat_dau GLOB '[0-2][0-9]:[0-5][0-9]' AND substr(gio_bat_dau,1,2) BETWEEN '00' AND '23'),
 gio_ket_thuc TEXT NOT NULL CHECK(length(gio_ket_thuc) = 5 AND gio_ket_thuc GLOB '[0-2][0-9]:[0-5][0-9]' AND substr(gio_ket_thuc,1,2) BETWEEN '00' AND '23'),
 ngay_ap_dung_tu TEXT NOT NULL CHECK (length(ngay_ap_dung_tu) = 10 AND ngay_ap_dung_tu GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(ngay_ap_dung_tu, '+0 days') IS NOT NULL AND date(ngay_ap_dung_tu, '+0 days') = ngay_ap_dung_tu),
 ngay_ap_dung_den TEXT NOT NULL CHECK (length(ngay_ap_dung_den) = 10 AND ngay_ap_dung_den GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(ngay_ap_dung_den, '+0 days') IS NOT NULL AND date(ngay_ap_dung_den, '+0 days') = ngay_ap_dung_den),
 CHECK(gio_bat_dau < gio_ket_thuc), CHECK(ngay_ap_dung_tu <= ngay_ap_dung_den),
 FOREIGN KEY (ma_lop_hoc_phan) REFERENCES LOP_HOC_PHAN(ma_lop_hoc_phan) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE DANG_KY (
 ma_dang_ky TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_dang_ky)) > 0), ma_sinh_vien TEXT NOT NULL, ma_lop_hoc_phan TEXT NOT NULL,
 ngay_dang_ky TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(ngay_dang_ky) = 19 AND datetime(ngay_dang_ky, '+0 seconds') IS NOT NULL AND datetime(ngay_dang_ky, '+0 seconds') = ngay_dang_ky),
 trang_thai TEXT NOT NULL DEFAULT 'DANG_KY' CHECK(trang_thai IN ('DANG_KY','DA_HUY')),
 UNIQUE(ma_sinh_vien,ma_lop_hoc_phan),
 FOREIGN KEY (ma_sinh_vien) REFERENCES SINH_VIEN(ma_sinh_vien) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_lop_hoc_phan) REFERENCES LOP_HOC_PHAN(ma_lop_hoc_phan) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE TABLE DIEM (
 ma_diem TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_diem)) > 0), ma_dang_ky TEXT NOT NULL UNIQUE,
 diem_bai_tap REAL CHECK(diem_bai_tap IS NULL OR (typeof(diem_bai_tap) IN ('real','integer') AND diem_bai_tap BETWEEN 0 AND 10)),
 diem_giua_ky REAL CHECK(diem_giua_ky IS NULL OR (typeof(diem_giua_ky) IN ('real','integer') AND diem_giua_ky BETWEEN 0 AND 10)),
 diem_cuoi_ky REAL CHECK(diem_cuoi_ky IS NULL OR (typeof(diem_cuoi_ky) IN ('real','integer') AND diem_cuoi_ky BETWEEN 0 AND 10)),
 diem_tong_ket REAL CHECK(diem_tong_ket IS NULL OR (typeof(diem_tong_ket) IN ('real','integer') AND diem_tong_ket BETWEEN 0 AND 10)),
 FOREIGN KEY (ma_dang_ky) REFERENCES DANG_KY(ma_dang_ky) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE INDEX IX_LOP_HOC_PHAN_ma_mon_hoc ON LOP_HOC_PHAN(ma_mon_hoc);

CREATE INDEX IX_LOP_HOC_PHAN_ma_hoc_ky ON LOP_HOC_PHAN(ma_hoc_ky);

CREATE INDEX IX_LOP_HOC_PHAN_ma_giao_vien ON LOP_HOC_PHAN(ma_giao_vien);

CREATE INDEX IX_LICH_HOC_ma_lop_hoc_phan ON LICH_HOC(ma_lop_hoc_phan);

CREATE INDEX IX_LICH_HOC_phong_hoc_thu ON LICH_HOC(phong_hoc,thu);

CREATE INDEX IX_DANG_KY_ma_lop_hoc_phan_trang_thai ON DANG_KY(ma_lop_hoc_phan,trang_thai);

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

CREATE TRIGGER TG_PK_MON_HOC
BEFORE UPDATE OF ma_mon_hoc ON MON_HOC
FOR EACH ROW
WHEN NEW.ma_mon_hoc IS NOT OLD.ma_mon_hoc
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_HOC_KY
BEFORE UPDATE OF ma_hoc_ky ON HOC_KY
FOR EACH ROW
WHEN NEW.ma_hoc_ky IS NOT OLD.ma_hoc_ky
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_LOP_HOC_PHAN
BEFORE UPDATE OF ma_lop_hoc_phan ON LOP_HOC_PHAN
FOR EACH ROW
WHEN NEW.ma_lop_hoc_phan IS NOT OLD.ma_lop_hoc_phan
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_LICH_HOC
BEFORE UPDATE OF ma_lich_hoc ON LICH_HOC
FOR EACH ROW
WHEN NEW.ma_lich_hoc IS NOT OLD.ma_lich_hoc
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_DANG_KY
BEFORE UPDATE OF ma_dang_ky ON DANG_KY
FOR EACH ROW
WHEN NEW.ma_dang_ky IS NOT OLD.ma_dang_ky
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ma dinh danh.') WHERE 1;
END;

CREATE TRIGGER TG_PK_DIEM
BEFORE UPDATE OF ma_diem ON DIEM
FOR EACH ROW
WHEN NEW.ma_diem IS NOT OLD.ma_diem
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

CREATE TRIGGER TG_GV_LOP_INSERT
BEFORE INSERT ON LOP_HOC_PHAN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Giang vien khong du dieu kien phan cong.') WHERE NOT EXISTS(SELECT 1 FROM GIAO_VIEN g JOIN NGUOI_DUNG n ON n.ma_nguoi_dung=g.ma_nguoi_dung WHERE g.ma_giao_vien=NEW.ma_giao_vien AND g.trang_thai='DANG_CONG_TAC' AND n.trang_thai='HOAT_DONG');
END;

CREATE TRIGGER TG_GV_LOP_UPDATE
BEFORE UPDATE OF ma_giao_vien ON LOP_HOC_PHAN
FOR EACH ROW
WHEN NEW.ma_giao_vien IS NOT OLD.ma_giao_vien
BEGIN
 SELECT RAISE(ABORT, 'Giang vien khong du dieu kien phan cong.') WHERE NOT EXISTS(SELECT 1 FROM GIAO_VIEN g JOIN NGUOI_DUNG n ON n.ma_nguoi_dung=g.ma_nguoi_dung WHERE g.ma_giao_vien=NEW.ma_giao_vien AND g.trang_thai='DANG_CONG_TAC' AND n.trang_thai='HOAT_DONG');
END;

CREATE TRIGGER TG01_DANG_KY_INSERT
BEFORE INSERT ON DANG_KY
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG01: Hoc ky dong hoac ngoai han dang ky/huy.') WHERE NOT EXISTS(SELECT 1 FROM LOP_HOC_PHAN l JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE l.ma_lop_hoc_phan=NEW.ma_lop_hoc_phan AND h.trang_thai='MO' AND datetime('now','+7 hours') BETWEEN h.ngay_mo_dang_ky AND h.ngay_dong_dang_ky); SELECT RAISE(ABORT, 'Dang ky moi phai o trang thai DANG_KY.') WHERE NEW.trang_thai <> 'DANG_KY'; SELECT RAISE(ABORT, 'Sinh vien khong du dieu kien dang ky.') WHERE NEW.trang_thai='DANG_KY' AND NOT EXISTS(SELECT 1 FROM SINH_VIEN s JOIN NGUOI_DUNG n ON n.ma_nguoi_dung=s.ma_nguoi_dung WHERE s.ma_sinh_vien=NEW.ma_sinh_vien AND s.trang_thai='DANG_HOC' AND n.trang_thai='HOAT_DONG'); SELECT RAISE(ABORT, 'Lop chua co lich hoc.') WHERE NEW.trang_thai='DANG_KY' AND NOT EXISTS(SELECT 1 FROM LICH_HOC WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan);
END;

CREATE TRIGGER TG01_DANG_KY_UPDATE
BEFORE UPDATE ON DANG_KY
FOR EACH ROW
WHEN NEW.trang_thai IS NOT OLD.trang_thai
BEGIN
 SELECT RAISE(ABORT, 'TG01: Hoc ky dong hoac ngoai han dang ky/huy.') WHERE NOT EXISTS(SELECT 1 FROM LOP_HOC_PHAN l JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE l.ma_lop_hoc_phan=NEW.ma_lop_hoc_phan AND h.trang_thai='MO' AND datetime('now','+7 hours') BETWEEN h.ngay_mo_dang_ky AND h.ngay_dong_dang_ky); SELECT RAISE(ABORT, 'Khong duoc doi sinh vien/lop cua dang ky.') WHERE NEW.ma_sinh_vien IS NOT OLD.ma_sinh_vien OR NEW.ma_lop_hoc_phan IS NOT OLD.ma_lop_hoc_phan; SELECT RAISE(ABORT, 'TG01: Khong duoc huy dang ky da co diem.') WHERE NEW.trang_thai='DA_HUY' AND EXISTS(SELECT 1 FROM DIEM WHERE ma_dang_ky=OLD.ma_dang_ky); SELECT RAISE(ABORT, 'Sinh vien khong du dieu kien dang ky.') WHERE NEW.trang_thai='DANG_KY' AND NOT EXISTS(SELECT 1 FROM SINH_VIEN s JOIN NGUOI_DUNG n ON n.ma_nguoi_dung=s.ma_nguoi_dung WHERE s.ma_sinh_vien=NEW.ma_sinh_vien AND s.trang_thai='DANG_HOC' AND n.trang_thai='HOAT_DONG'); SELECT RAISE(ABORT, 'Lop chua co lich hoc.') WHERE NEW.trang_thai='DANG_KY' AND NOT EXISTS(SELECT 1 FROM LICH_HOC WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan);
END;

CREATE TRIGGER TG_DANG_KY_DINH_DANH
BEFORE UPDATE OF ma_sinh_vien,ma_lop_hoc_phan ON DANG_KY
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc doi sinh vien/lop cua dang ky.') WHERE NEW.ma_sinh_vien IS NOT OLD.ma_sinh_vien OR NEW.ma_lop_hoc_phan IS NOT OLD.ma_lop_hoc_phan;
END;

CREATE TRIGGER TG_DANG_KY_NGAY
BEFORE UPDATE OF ngay_dang_ky ON DANG_KY
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Khong duoc thay doi ngay dang ky goc.') WHERE NEW.ngay_dang_ky IS NOT OLD.ngay_dang_ky;
END;

CREATE TRIGGER TG_DANG_KY_DELETE
BEFORE DELETE ON DANG_KY
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Khong xoa lich su dang ky; su dung DA_HUY.') WHERE 1;
END;

CREATE TRIGGER TG05_DANG_KY_INSERT
BEFORE INSERT ON DANG_KY
FOR EACH ROW
WHEN NEW.trang_thai='DANG_KY'
BEGIN
 SELECT RAISE(ABORT, 'TG05: Lop da du si so.') WHERE (SELECT COUNT(*) FROM DANG_KY WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan AND trang_thai='DANG_KY') >= (SELECT si_so_toi_da FROM LOP_HOC_PHAN WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan);
END;

CREATE TRIGGER TG05_DANG_KY_UPDATE
BEFORE UPDATE OF trang_thai ON DANG_KY
FOR EACH ROW
WHEN NEW.trang_thai='DANG_KY' AND OLD.trang_thai<>'DANG_KY'
BEGIN
 SELECT RAISE(ABORT, 'TG05: Lop da du si so.') WHERE (SELECT COUNT(*) FROM DANG_KY WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan AND trang_thai='DANG_KY' AND ma_dang_ky<>OLD.ma_dang_ky) >= (SELECT si_so_toi_da FROM LOP_HOC_PHAN WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan);
END;

CREATE TRIGGER TG05_LOP_UPDATE
BEFORE UPDATE OF si_so_toi_da ON LOP_HOC_PHAN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG05: Si so toi da nho hon so dang ky hien tai.') WHERE NEW.si_so_toi_da < (SELECT COUNT(*) FROM DANG_KY WHERE ma_lop_hoc_phan=NEW.ma_lop_hoc_phan AND trang_thai='DANG_KY');
END;

CREATE TRIGGER TG02_LICH_INSERT
AFTER INSERT ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG02: Trung phong hoc.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LICH_HOC b ON a.ma_lich_hoc<b.ma_lich_hoc WHERE a.phong_hoc=b.phong_hoc AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG03_LICH_INSERT
AFTER INSERT ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG03: Trung lich giang vien.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LICH_HOC b ON a.ma_lich_hoc<b.ma_lich_hoc JOIN LOP_HOC_PHAN x ON x.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN LOP_HOC_PHAN y ON y.ma_lop_hoc_phan=b.ma_lop_hoc_phan WHERE x.ma_giao_vien=y.ma_giao_vien AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG04_LICH_INSERT
AFTER INSERT ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG04: Doi lich gay trung lich sinh vien.') WHERE EXISTS(SELECT 1 FROM DANG_KY d JOIN DANG_KY e ON d.ma_sinh_vien=e.ma_sinh_vien AND d.ma_dang_ky<e.ma_dang_ky JOIN LICH_HOC a ON a.ma_lop_hoc_phan=d.ma_lop_hoc_phan JOIN LICH_HOC b ON b.ma_lop_hoc_phan=e.ma_lop_hoc_phan WHERE d.trang_thai='DANG_KY' AND e.trang_thai='DANG_KY' AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG04_DANG_KY_INSERT
AFTER INSERT ON DANG_KY
FOR EACH ROW
WHEN NEW.trang_thai='DANG_KY'
BEGIN
 SELECT RAISE(ABORT, 'TG04: Trung lich sinh vien.') WHERE EXISTS(SELECT 1 FROM DANG_KY d JOIN DANG_KY e ON d.ma_sinh_vien=e.ma_sinh_vien AND d.ma_dang_ky<e.ma_dang_ky JOIN LICH_HOC a ON a.ma_lop_hoc_phan=d.ma_lop_hoc_phan JOIN LICH_HOC b ON b.ma_lop_hoc_phan=e.ma_lop_hoc_phan WHERE d.trang_thai='DANG_KY' AND e.trang_thai='DANG_KY' AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG02_LICH_UPDATE
AFTER UPDATE ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG02: Trung phong hoc.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LICH_HOC b ON a.ma_lich_hoc<b.ma_lich_hoc WHERE a.phong_hoc=b.phong_hoc AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG03_LICH_UPDATE
AFTER UPDATE ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG03: Trung lich giang vien.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LICH_HOC b ON a.ma_lich_hoc<b.ma_lich_hoc JOIN LOP_HOC_PHAN x ON x.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN LOP_HOC_PHAN y ON y.ma_lop_hoc_phan=b.ma_lop_hoc_phan WHERE x.ma_giao_vien=y.ma_giao_vien AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG04_LICH_UPDATE
AFTER UPDATE ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG04: Doi lich gay trung lich sinh vien.') WHERE EXISTS(SELECT 1 FROM DANG_KY d JOIN DANG_KY e ON d.ma_sinh_vien=e.ma_sinh_vien AND d.ma_dang_ky<e.ma_dang_ky JOIN LICH_HOC a ON a.ma_lop_hoc_phan=d.ma_lop_hoc_phan JOIN LICH_HOC b ON b.ma_lop_hoc_phan=e.ma_lop_hoc_phan WHERE d.trang_thai='DANG_KY' AND e.trang_thai='DANG_KY' AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG04_DANG_KY_UPDATE
AFTER UPDATE ON DANG_KY
FOR EACH ROW
WHEN NEW.trang_thai='DANG_KY'
BEGIN
 SELECT RAISE(ABORT, 'TG04: Trung lich sinh vien.') WHERE EXISTS(SELECT 1 FROM DANG_KY d JOIN DANG_KY e ON d.ma_sinh_vien=e.ma_sinh_vien AND d.ma_dang_ky<e.ma_dang_ky JOIN LICH_HOC a ON a.ma_lop_hoc_phan=d.ma_lop_hoc_phan JOIN LICH_HOC b ON b.ma_lop_hoc_phan=e.ma_lop_hoc_phan WHERE d.trang_thai='DANG_KY' AND e.trang_thai='DANG_KY' AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG03_LOP_UPDATE
AFTER UPDATE OF ma_giao_vien ON LOP_HOC_PHAN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'TG03: Phan cong gay trung lich giang vien.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LICH_HOC b ON a.ma_lich_hoc<b.ma_lich_hoc JOIN LOP_HOC_PHAN x ON x.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN LOP_HOC_PHAN y ON y.ma_lop_hoc_phan=b.ma_lop_hoc_phan WHERE x.ma_giao_vien=y.ma_giao_vien AND a.thu=b.thu AND a.gio_bat_dau<b.gio_ket_thuc AND b.gio_bat_dau<a.gio_ket_thuc
 AND max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)<=min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)
 AND julianday(max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu))
 + (((a.thu-1)%7 - CAST(strftime('%w',max(a.ngay_ap_dung_tu,b.ngay_ap_dung_tu)) AS INTEGER)+7)%7)
 <= julianday(min(a.ngay_ap_dung_den,b.ngay_ap_dung_den)));
END;

CREATE TRIGGER TG_RANGE_LICH_HOC_INSERT
AFTER INSERT ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Lich hoc nam ngoai thoi gian hoc ky.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LOP_HOC_PHAN l ON l.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE a.ngay_ap_dung_tu<h.ngay_bat_dau OR a.ngay_ap_dung_den>h.ngay_ket_thuc);
END;

CREATE TRIGGER TG_RANGE_LICH_HOC_UPDATE
AFTER UPDATE ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Lich hoc nam ngoai thoi gian hoc ky.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LOP_HOC_PHAN l ON l.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE a.ngay_ap_dung_tu<h.ngay_bat_dau OR a.ngay_ap_dung_den>h.ngay_ket_thuc);
END;

CREATE TRIGGER TG_RANGE_LOP_HOC_PHAN_UPDATE
AFTER UPDATE OF ma_hoc_ky ON LOP_HOC_PHAN
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Lich hoc nam ngoai thoi gian hoc ky.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LOP_HOC_PHAN l ON l.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE a.ngay_ap_dung_tu<h.ngay_bat_dau OR a.ngay_ap_dung_den>h.ngay_ket_thuc);
END;

CREATE TRIGGER TG_RANGE_HOC_KY_UPDATE
AFTER UPDATE OF ngay_bat_dau,ngay_ket_thuc ON HOC_KY
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Lich hoc nam ngoai thoi gian hoc ky.') WHERE EXISTS(SELECT 1 FROM LICH_HOC a JOIN LOP_HOC_PHAN l ON l.ma_lop_hoc_phan=a.ma_lop_hoc_phan JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE a.ngay_ap_dung_tu<h.ngay_bat_dau OR a.ngay_ap_dung_den>h.ngay_ket_thuc);
END;

CREATE TRIGGER TG_LICH_DELETE
BEFORE DELETE ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Khong xoa lich cuoi cua lop dang co sinh vien.') WHERE EXISTS(SELECT 1 FROM DANG_KY WHERE ma_lop_hoc_phan=OLD.ma_lop_hoc_phan AND trang_thai='DANG_KY') AND (SELECT COUNT(*) FROM LICH_HOC WHERE ma_lop_hoc_phan=OLD.ma_lop_hoc_phan)<=1;
END;

CREATE TRIGGER TG_LICH_MOVE
BEFORE UPDATE OF ma_lop_hoc_phan ON LICH_HOC
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Khong chuyen lich cuoi cua lop dang co sinh vien.') WHERE NEW.ma_lop_hoc_phan<>OLD.ma_lop_hoc_phan AND EXISTS(SELECT 1 FROM DANG_KY WHERE ma_lop_hoc_phan=OLD.ma_lop_hoc_phan AND trang_thai='DANG_KY') AND (SELECT COUNT(*) FROM LICH_HOC WHERE ma_lop_hoc_phan=OLD.ma_lop_hoc_phan)<=1;
END;

CREATE TRIGGER TG_DIEM_VALIDATE_INSERT
BEFORE INSERT ON DIEM
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Diem: Dang ky khong hop le hoac qua han nhap/sua.') WHERE NOT EXISTS(SELECT 1 FROM DANG_KY d JOIN LOP_HOC_PHAN l ON l.ma_lop_hoc_phan=d.ma_lop_hoc_phan JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE d.ma_dang_ky=NEW.ma_dang_ky AND d.trang_thai='DANG_KY' AND datetime('now','+7 hours')<=h.han_nhap_sua_diem);
END;

CREATE TRIGGER TG_DIEM_TOTAL_INSERT
AFTER INSERT ON DIEM
FOR EACH ROW
WHEN NEW.diem_tong_ket IS NOT (CASE WHEN NEW.diem_bai_tap IS NULL OR NEW.diem_giua_ky IS NULL OR NEW.diem_cuoi_ky IS NULL THEN NULL ELSE ROUND(0.20*NEW.diem_bai_tap+0.30*NEW.diem_giua_ky+0.50*NEW.diem_cuoi_ky,2) END)
BEGIN
 UPDATE DIEM SET diem_tong_ket=CASE WHEN NEW.diem_bai_tap IS NULL OR NEW.diem_giua_ky IS NULL OR NEW.diem_cuoi_ky IS NULL THEN NULL ELSE ROUND(0.20*NEW.diem_bai_tap+0.30*NEW.diem_giua_ky+0.50*NEW.diem_cuoi_ky,2) END WHERE ma_diem=NEW.ma_diem;
END;

CREATE TRIGGER TG_DIEM_VALIDATE_UPDATE
BEFORE UPDATE ON DIEM
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Diem: Dang ky khong hop le hoac qua han nhap/sua.') WHERE NOT EXISTS(SELECT 1 FROM DANG_KY d JOIN LOP_HOC_PHAN l ON l.ma_lop_hoc_phan=d.ma_lop_hoc_phan JOIN HOC_KY h ON h.ma_hoc_ky=l.ma_hoc_ky WHERE d.ma_dang_ky=NEW.ma_dang_ky AND d.trang_thai='DANG_KY' AND datetime('now','+7 hours')<=h.han_nhap_sua_diem); SELECT RAISE(ABORT, 'Khong chuyen bo diem sang dang ky khac.') WHERE NEW.ma_dang_ky IS NOT OLD.ma_dang_ky;
END;

CREATE TRIGGER TG_DIEM_TOTAL_UPDATE
AFTER UPDATE ON DIEM
FOR EACH ROW
WHEN NEW.diem_tong_ket IS NOT (CASE WHEN NEW.diem_bai_tap IS NULL OR NEW.diem_giua_ky IS NULL OR NEW.diem_cuoi_ky IS NULL THEN NULL ELSE ROUND(0.20*NEW.diem_bai_tap+0.30*NEW.diem_giua_ky+0.50*NEW.diem_cuoi_ky,2) END)
BEGIN
 UPDATE DIEM SET diem_tong_ket=CASE WHEN NEW.diem_bai_tap IS NULL OR NEW.diem_giua_ky IS NULL OR NEW.diem_cuoi_ky IS NULL THEN NULL ELSE ROUND(0.20*NEW.diem_bai_tap+0.30*NEW.diem_giua_ky+0.50*NEW.diem_cuoi_ky,2) END WHERE ma_diem=NEW.ma_diem;
END;

CREATE TRIGGER TG_DIEM_DELETE
BEFORE DELETE ON DIEM
FOR EACH ROW
BEGIN
 SELECT RAISE(ABORT, 'Khong xoa lich su diem; cap nhat diem theo quy trinh.') WHERE 1;
END;

-- ===================== LOP HOC AO (Virtual Classroom) =====================
-- Chi luu du lieu can giu lai. Trang thai thay doi lien tuc (gio tay, micro,
-- animation, camera, ket noi) nam o server realtime, khong ghi vao day.
-- Gia tri mau_nhan_vat / kieu_toc khop id trong assets/3d/manifest.json.

CREATE TABLE BUOI_HOC_TRUC_TUYEN (
 ma_buoi TEXT PRIMARY KEY NOT NULL CHECK (length(trim(ma_buoi)) > 0),
 ma_lop_hoc_phan TEXT NOT NULL,
 ma_lich_hoc TEXT,
 nguoi_mo TEXT NOT NULL,
 trang_thai TEXT NOT NULL DEFAULT 'CHO' CHECK(trang_thai IN ('CHO','DANG_DIEN_RA','KET_THUC')),
 tao_luc TEXT NOT NULL DEFAULT (datetime('now','+7 hours')) CHECK (length(tao_luc) = 19 AND datetime(tao_luc, '+0 seconds') = tao_luc),
 bat_dau TEXT CHECK (bat_dau IS NULL OR (length(bat_dau) = 19 AND datetime(bat_dau, '+0 seconds') = bat_dau)),
 ket_thuc TEXT CHECK (ket_thuc IS NULL OR (length(ket_thuc) = 19 AND datetime(ket_thuc, '+0 seconds') = ket_thuc)),
 CHECK(trang_thai <> 'DANG_DIEN_RA' OR bat_dau IS NOT NULL),
 CHECK(trang_thai <> 'KET_THUC' OR ket_thuc IS NOT NULL),
 CHECK(bat_dau IS NULL OR ket_thuc IS NULL OR bat_dau <= ket_thuc),
 FOREIGN KEY (ma_lop_hoc_phan) REFERENCES LOP_HOC_PHAN(ma_lop_hoc_phan) ON DELETE RESTRICT ON UPDATE RESTRICT,
 FOREIGN KEY (ma_lich_hoc) REFERENCES LICH_HOC(ma_lich_hoc) ON DELETE RESTRICT ON UPDATE RESTRICT,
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

CREATE INDEX IX_LOP_HOC_PHAN_ma_lop_truong ON LOP_HOC_PHAN(ma_lop_truong);

CREATE UNIQUE INDEX UX_BUOI_DANG_MO ON BUOI_HOC_TRUC_TUYEN(ma_lop_hoc_phan) WHERE trang_thai <> 'KET_THUC';

CREATE INDEX IX_BUOI_ma_lop_hoc_phan ON BUOI_HOC_TRUC_TUYEN(ma_lop_hoc_phan, tao_luc);

CREATE UNIQUE INDEX UX_THAM_GIA_DANG_O ON THAM_GIA_BUOI(ma_buoi, ma_nguoi_dung) WHERE roi_luc IS NULL;

CREATE UNIQUE INDEX UX_THAM_GIA_GHE ON THAM_GIA_BUOI(ma_buoi, so_ghe) WHERE roi_luc IS NULL AND so_ghe IS NOT NULL;

CREATE INDEX IX_THAM_GIA_ma_nguoi_dung ON THAM_GIA_BUOI(ma_nguoi_dung);

CREATE INDEX IX_PHONG_NHOM_ma_buoi ON PHONG_NHOM(ma_buoi);

CREATE INDEX IX_THANH_VIEN_NHOM_ma_nguoi_dung ON THANH_VIEN_NHOM(ma_nguoi_dung);

CREATE INDEX IX_TIN_NHAN_kenh ON TIN_NHAN(ma_buoi, ma_phong, gui_luc);

-- Du lieu duoi day chi danh cho demo/kiem thu, khong dung lam tai khoan production.
-- Hash mau co dang pbkdf2_sha256$iterations$salt$base64_digest.
-- Tai khoan: admin, gv01, gv02, sv01, sv02, sv03. Mat khau DEMO: DemoOnly2026!
-- PBKDF2-HMAC-SHA256, 600000 vong, dklen=32; password va chuoi salt ma hoa UTF-8.
-- Salt la chuoi hien thi (khong hex-decode); digest ma hoa Base64 chuan.
-- Backend phai verify hash theo quy uoc nay (so sanh constant-time), khong so
-- sanh truc tiep hash voi mat khau nhu backend cu. Doi mat khau khi trien khai.
INSERT INTO NGUOI_DUNG VALUES ('ND_ADMIN','admin','pbkdf2_sha256$600000$e6ffa6fa0e405a4a608966c8$Kc/IHc5lsUJHCpt4m2D8n9ad0KB8ZS3lT0X6Pw2MZOU=','admin@example.test','ADMIN','HOAT_DONG');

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
INSERT INTO MON_HOC VALUES
 ('MH01','Cơ sở dữ liệu',3,'Thiết kế và truy vấn dữ liệu'),
 ('MH02','Lập trình Python',3,'Lập trình ứng dụng'),
 ('MH03','Phân tích hệ thống',3,'Đặc tả nghiệp vụ');
INSERT INTO HOC_KY VALUES
 ('HK01','Học kỳ kiểm thử',strftime('%Y','now','+7 hours'),date('now','+7 hours','-30 days'),date('now','+7 hours','+180 days'),'MO',datetime('now','+7 hours','-60 days'),datetime('now','+7 hours','+30 days'),datetime('now','+7 hours','+210 days'));
INSERT INTO LOP_HOC_PHAN VALUES
 ('LHP01','MH01','HK01','GV01','CSDL-01',2,NULL),
 ('LHP02','MH02','HK01','GV02','PYTHON-01',50,NULL),
 ('LHP03','MH03','HK01','GV01','PTHT-01',50,NULL);
INSERT INTO LICH_HOC VALUES
 ('LH01','LHP01','A101',2,'08:00','10:00',date('now','+7 hours','-30 days'),date('now','+7 hours','+180 days')),
 ('LH02','LHP02','A102',3,'08:00','10:00',date('now','+7 hours','-30 days'),date('now','+7 hours','+180 days')),
 ('LH03','LHP03','A101',2,'10:00','12:00',date('now','+7 hours','-30 days'),date('now','+7 hours','+180 days'));
INSERT INTO DANG_KY(ma_dang_ky,ma_sinh_vien,ma_lop_hoc_phan) VALUES
 ('DK01','SV01','LHP01'),('DK02','SV02','LHP01'),('DK03','SV01','LHP02'),('DK04','SV03','LHP02'),('DK05','SV02','LHP03');
INSERT INTO DIEM(ma_diem,ma_dang_ky,diem_bai_tap,diem_giua_ky,diem_cuoi_ky) VALUES
 ('D01','DK01',8,7,9),('D02','DK02',7.5,8,8.5),('D03','DK03',9,NULL,NULL);
COMMIT;
PRAGMA foreign_key_check;
PRAGMA integrity_check;
SELECT ma_diem,ma_dang_ky,diem_bai_tap,diem_giua_ky,diem_cuoi_ky,diem_tong_ket FROM DIEM ORDER BY ma_diem;
