from sqlalchemy import Column, ForeignKey, Integer, String

from core.database import Base


class LichHoc(Base):
    __tablename__ = "LICH_HOC"
    ma_lich_hoc = Column(String, primary_key=True)
    ma_lop_hoc_phan = Column(
        String,
        ForeignKey(
            "LOP_HOC_PHAN.ma_lop_hoc_phan", ondelete="RESTRICT", onupdate="RESTRICT"
        ),
        nullable=False,
    )
    phong_hoc = Column(String, nullable=False)
    thu = Column(Integer, nullable=False)
    gio_bat_dau = Column(String, nullable=False)
    gio_ket_thuc = Column(String, nullable=False)
    ngay_ap_dung_tu = Column(String, nullable=False)
    ngay_ap_dung_den = Column(String, nullable=False)
