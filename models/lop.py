from sqlalchemy import Column, ForeignKey, Integer, String

from core.database import Base


class LopHocPhan(Base):
    __tablename__ = "LOP_HOC_PHAN"
    ma_lop_hoc_phan = Column(String, primary_key=True)
    ma_mon_hoc = Column(
        String,
        ForeignKey("MON_HOC.ma_mon_hoc", ondelete="RESTRICT", onupdate="RESTRICT"),
        nullable=False,
    )
    ma_hoc_ky = Column(
        String,
        ForeignKey("HOC_KY.ma_hoc_ky", ondelete="RESTRICT", onupdate="RESTRICT"),
        nullable=False,
    )
    ma_giao_vien = Column(
        String,
        ForeignKey("GIAO_VIEN.ma_giao_vien", ondelete="RESTRICT", onupdate="RESTRICT"),
        nullable=False,
    )
    ten_lop = Column(String, nullable=False)
    si_so_toi_da = Column(Integer, nullable=False, default=50)
