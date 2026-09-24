from sqlalchemy import Column, Integer, String
from core.database import Base

class NguoiDung(Base):
    __tablename__ = "NGUOI_DUNG"

    ma_nguoi_dung = Column(Integer, primary_key=True, autoincrement=True)
    ten_dang_nhap = Column(String, unique=True, nullable=False)
    mat_khau_ma_hoa = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    vai_tro = Column(String, nullable=False)