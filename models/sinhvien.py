from sqlalchemy import Column, Integer, String, ForeignKey
from core.database import Base

class SinhVien(Base):
    __tablename__ = "SINH_VIEN"

    ma_sinh_vien = Column(Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(Integer, nullable=False)
    ho_ten = Column(String, nullable=False)
    ngay_sinh = Column(String, nullable=True)
    so_dien_thoai = Column(String, nullable=True)
    dia_chi = Column(String, nullable=True)
    trang_thai = Column(String, nullable=True)