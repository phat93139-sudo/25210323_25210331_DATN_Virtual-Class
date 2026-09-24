PRAGMA foreign_keys = ON;

-- 1. Bảng NGƯỜI DÙNG
CREATE TABLE NGUOI_DUNG (
    ma_nguoi_dung INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_dang_nhap TEXT NOT NULL UNIQUE,
    mat_khau_ma_hoa TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    vai_tro TEXT NOT NULL
);

-- 2. Bảng SINH VIÊN
CREATE TABLE SINH_VIEN (
    ma_sinh_vien INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_nguoi_dung INTEGER NOT NULL UNIQUE,
    ho_ten TEXT NOT NULL,
    ngay_sinh TEXT NOT NULL, -- Định dạng YYYY-MM-DD
    so_dien_thoai TEXT NULL,
    dia_chi TEXT NULL,
    trang_thai TEXT NOT NULL,
    FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE CASCADE
);

-- 3. Bảng GIÁO VIÊN
CREATE TABLE GIAO_VIEN (
    ma_giao_vien INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_nguoi_dung INTEGER NOT NULL UNIQUE,
    ho_ten TEXT NOT NULL,
    email TEXT NULL,
    so_dien_thoai TEXT NULL,
    chuyen_mon TEXT NULL,
    trang_thai TEXT NOT NULL,
    FOREIGN KEY (ma_nguoi_dung) REFERENCES NGUOI_DUNG(ma_nguoi_dung) ON DELETE CASCADE
);

-- 4. Bảng MÔN HỌC
CREATE TABLE MON_HOC (
    ma_mon_hoc INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_mon_hoc TEXT NOT NULL,
    so_tin_chi INTEGER NOT NULL CHECK (so_tin_chi > 0),
    mo_ta TEXT NULL
);

-- 5. Bảng HỌC KỲ
CREATE TABLE HOC_KY (
    ma_hoc_ky INTEGER PRIMARY KEY AUTOINCREMENT,
    ten_hoc_ky TEXT NOT NULL,
    nam_hoc INTEGER NOT NULL,
    ngay_bat_dau TEXT NOT NULL,
    ngay_ket_thuc TEXT NOT NULL,
    CHECK (ngay_ket_thuc > ngay_bat_dau)
);

-- 6. Bảng LỚP HỌC PHẦN
CREATE TABLE LOP_HOC_PHAN (
    ma_lop_hoc_phan INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_mon_hoc INTEGER NOT NULL,
    ma_hoc_ky INTEGER NOT NULL,
    ma_giao_vien INTEGER NOT NULL,
    ten_lop TEXT NOT NULL,
    si_so_toi_da INTEGER NOT NULL DEFAULT 50,
    phong_hoc TEXT NULL,
    lich_hoc TEXT NULL,
    FOREIGN KEY (ma_mon_hoc) REFERENCES MON_HOC(ma_mon_hoc),
    FOREIGN KEY (ma_hoc_ky) REFERENCES HOC_KY(ma_hoc_ky),
    FOREIGN KEY (ma_giao_vien) REFERENCES GIAO_VIEN(ma_giao_vien)
);

-- 7. Bảng ĐĂNG KÝ
CREATE TABLE DANG_KY (
    ma_dang_ky INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_sinh_vien INTEGER NOT NULL,
    ma_lop_hoc_phan INTEGER NOT NULL,
    ngay_dang_ky TEXT NOT NULL DEFAULT (DATETIME('now', 'localtime')),
    trang_thai TEXT NOT NULL,
    CONSTRAINT UQ_DANG_KY_SV_LHP UNIQUE (ma_sinh_vien, ma_lop_hoc_phan),
    FOREIGN KEY (ma_sinh_vien) REFERENCES SINH_VIEN(ma_sinh_vien),
    FOREIGN KEY (ma_lop_hoc_phan) REFERENCES LOP_HOC_PHAN(ma_lop_hoc_phan)
);

-- 8. Bảng ĐIỂM
CREATE TABLE DIEM (
    ma_diem INTEGER PRIMARY KEY AUTOINCREMENT,
    ma_dang_ky INTEGER NOT NULL UNIQUE,
    diem_bai_tap REAL NULL CHECK (diem_bai_tap BETWEEN 0 AND 10),
    diem_giua_ky REAL NULL CHECK (diem_giua_ky BETWEEN 0 AND 10),
    diem_cuoi_ky REAL NULL CHECK (diem_cuoi_ky BETWEEN 0 AND 10),
    diem_tong_ket REAL NULL CHECK (diem_tong_ket BETWEEN 0 AND 10),
    FOREIGN KEY (ma_dang_ky) REFERENCES DANG_KY(ma_dang_ky) ON DELETE CASCADE
);