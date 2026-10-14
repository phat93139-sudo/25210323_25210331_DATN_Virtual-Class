from sqlalchemy import Column, String

from core.database import Base


class NguoiDung(Base):
    __tablename__ = "NGUOI_DUNG"

    ma_nguoi_dung = Column(String, primary_key=True)
    ten_dang_nhap = Column(String, unique=True, nullable=False)
    mat_khau_ma_hoa = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=True)
    vai_tro = Column(String, nullable=False)
    trang_thai = Column(String, nullable=False, default="HOAT_DONG")
