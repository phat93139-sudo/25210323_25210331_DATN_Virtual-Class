from sqlalchemy import Column, ForeignKey, Integer, String
from core.database import Base


class BuoiHocTrucTuyen(Base):
    __tablename__ = "BUOI_HOC_TRUC_TUYEN"

    ma_buoi = Column(String(36), primary_key=True)

    ma_lop = Column(
        String,
        ForeignKey("LOP.ma_lop"),
        nullable=False,
    )

    nguoi_mo = Column(
        String,
        ForeignKey("NGUOI_DUNG.ma_nguoi_dung"),
        nullable=False,
    )

    trang_thai = Column(String, nullable=False, default="CHO")

    tao_luc = Column(String, nullable=False)
    bat_dau = Column(String, nullable=True)
    ket_thuc = Column(String, nullable=True)


class ThamGiaBuoi(Base):
    __tablename__ = "THAM_GIA_BUOI"

    ma_tham_gia = Column(String(36), primary_key=True)

    ma_buoi = Column(
        String(36),
        ForeignKey("BUOI_HOC_TRUC_TUYEN.ma_buoi"),
        nullable=False,
    )

    ma_nguoi_dung = Column(
        String,
        ForeignKey("NGUOI_DUNG.ma_nguoi_dung"),
        nullable=False,
    )

    so_ghe = Column(Integer, nullable=True)

    vao_luc = Column(String, nullable=False)
    roi_luc = Column(String, nullable=True)
