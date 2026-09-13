from sqlalchemy.orm import Session
from Models.DangKy import DangKy
from Models.LopHocPhan import LopHocPhan

class DangKyService:
    @staticmethod
    def dang_ky_mon_hoc(db: Session, ma_sv: int, ma_lhp: int):
        # 1. Kiểm tra sỉ số lớp học phần
        lhp = db.query(LopHocPhan).filter(LopHocPhan.ma_lop_hoc_phan == ma_lhp).first()
        so_luong_hien_tai = db.query(DangKy).filter(DangKy.ma_lop_hoc_phan == ma_lhp).count()

        if so_luong_hien_tai >= lhp.si_so_toi_da:
            raise Exception("Lớp học phần đã đầy")

        # 2. Tạo bản ghi đăng ký mới
        new_dang_ky = DangKy(ma_sinh_vien=ma_sv, ma_lop_hoc_phan=ma_lhp, trang_thai="Thành công")
        db.add(new_dang_ky)
        db.commit()
        db.refresh(new_dang_ky)
        return new_dang_ky