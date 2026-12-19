from sqlalchemy import Column, ForeignKey, String, text
from core.database import Base

class Lop(Base):
    __tablename__= "LOP"
    ma_lop = Column(
        String,
        primary_key=True,
    )
    ma_giao_vien = Column(String, ForeignKey("GIAO_VIEN.ma_giao_vien"), nullable=False)
    ten_lop = Column(String, nullable=False)
    ma_moi = Column(String, nullable=False, unique=True)
    tao_luc = Column(String, nullable=False, server_default=text("(datetime('now', '+7 hours'))"))

class ThanhVienLop(Base):
    __tablename__= "THANH_VIEN_LOP"
    ma_lop = Column(String, ForeignKey("LOP.ma_lop"), primary_key=True)
    ma_sinh_vien = Column(String, ForeignKey("SINH_VIEN.ma_sinh_vien"), primary_key=True)
    tham_gia_luc = Column(String, nullable=False, server_default=text("(datetime('now', '+7 hours'))"))