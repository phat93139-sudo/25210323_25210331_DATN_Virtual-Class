from sqlalchemy import Column, ForeignKey, String

from core.database import Base


class SinhVien(Base):
    __tablename__ = "SINH_VIEN"

    ma_sinh_vien = Column(String, primary_key=True)
    ma_nguoi_dung = Column(
        String,
        ForeignKey(
            "NGUOI_DUNG.ma_nguoi_dung", ondelete="RESTRICT", onupdate="RESTRICT"
        ),
        nullable=False,
        unique=True,
    )
    ho_ten = Column(String, nullable=False)
    ngay_sinh = Column(String, nullable=True)
    so_dien_thoai = Column(String, nullable=True)
    dia_chi = Column(String, nullable=True)
    trang_thai = Column(String, nullable=False, default="DANG_HOC")
