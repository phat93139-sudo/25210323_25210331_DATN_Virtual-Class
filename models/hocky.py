from sqlalchemy import Column, String

from core.database import Base


class HocKy(Base):
    __tablename__ = "HOC_KY"
    ma_hoc_ky = Column(String, primary_key=True)
    ten_hoc_ky = Column(String, nullable=False)
    nam_hoc = Column(String, nullable=False)
    ngay_bat_dau = Column(String, nullable=False)
    ngay_ket_thuc = Column(String, nullable=False)
    trang_thai = Column(String, nullable=False, default="DONG")
    ngay_mo_dang_ky = Column(String, nullable=False)
    ngay_dong_dang_ky = Column(String, nullable=False)
    han_nhap_sua_diem = Column(String, nullable=False)
