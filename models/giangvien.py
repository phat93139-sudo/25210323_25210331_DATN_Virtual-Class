from sqlalchemy import Column, Integer, String
from core.database import Base

class GiangVien(Base):
    __tablename__ = "GIAO_VIEN"

    ma_giao_vien = Column(Integer, primary_key=True, autoincrement=True)
    ma_nguoi_dung = Column(Integer, nullable=False)
    ho_ten = Column(String, nullable=False)
    email = Column(String, nullable=False)
    so_dien_thoai = Column(String, nullable=True)
    chuyen_mon = Column(String, nullable=True)
    trang_thai = Column(String, nullable=True)