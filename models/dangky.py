from sqlalchemy import Column, ForeignKey, String, text

from core.database import Base


class DangKy(Base):
    __tablename__ = "DANG_KY"
    ma_dang_ky = Column(String, primary_key=True)
    ma_sinh_vien = Column(
        String,
        ForeignKey("SINH_VIEN.ma_sinh_vien", ondelete="RESTRICT", onupdate="RESTRICT"),
        nullable=False,
    )
    ma_lop_hoc_phan = Column(
        String,
        ForeignKey(
            "LOP_HOC_PHAN.ma_lop_hoc_phan", ondelete="RESTRICT", onupdate="RESTRICT"
        ),
        nullable=False,
    )
    ngay_dang_ky = Column(
        String, nullable=False, server_default=text("(datetime('now','+7 hours'))")
    )
    trang_thai = Column(String, nullable=False, default="DANG_KY")
