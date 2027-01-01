from sqlalchemy import Column, ForeignKey, Integer, String, text
from core.database import Base


class PhongNhom(Base):
    __tablename__ = "PHONG_NHOM"

    ma_phong = Column(String(36), primary_key=True)

    ma_buoi = Column(
        String(36),
        ForeignKey("BUOI_HOC_TRUC_TUYEN.ma_buoi"),
        nullable=False,
    )

    ten_phong = Column(String, nullable=False)
    mau_nhom = Column(String(7), nullable=False)

    ma_nhom_truong = Column(
        String,
        ForeignKey("NGUOI_DUNG.ma_nguoi_dung"),
        nullable=True,
    )

    thoi_luong_phut = Column(Integer, nullable=True)
    trang_thai = Column(String, nullable=False, default="MO")

    tao_luc = Column(
        String,
        nullable=False,
        server_default=text("(datetime('now', '+7 hours'))"),
    )
    dong_luc = Column(String, nullable=True)


class ThanhVienNhom(Base):
    __tablename__ = "THANH_VIEN_NHOM"

    ma_phong = Column(
        String(36),
        ForeignKey("PHONG_NHOM.ma_phong"),
        primary_key=True,
    )

    ma_nguoi_dung = Column(
        String,
        ForeignKey("NGUOI_DUNG.ma_nguoi_dung"),
        primary_key=True,
    )

    so_ghe = Column(Integer, nullable=True)
