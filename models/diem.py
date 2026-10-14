from sqlalchemy import Column, Float, ForeignKey, String

from core.database import Base


class Diem(Base):
    __tablename__ = "DIEM"
    ma_diem = Column(String, primary_key=True)
    ma_dang_ky = Column(
        String,
        ForeignKey("DANG_KY.ma_dang_ky", ondelete="RESTRICT", onupdate="RESTRICT"),
        nullable=False,
        unique=True,
    )
    diem_bai_tap = Column(Float, nullable=True)
    diem_giua_ky = Column(Float, nullable=True)
    diem_cuoi_ky = Column(Float, nullable=True)
    diem_tong_ket = Column(Float, nullable=True)
