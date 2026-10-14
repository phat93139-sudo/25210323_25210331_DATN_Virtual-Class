from sqlalchemy import Column, Integer, String

from core.database import Base


class MonHoc(Base):
    __tablename__ = "MON_HOC"
    ma_mon_hoc = Column(String, primary_key=True)
    ten_mon_hoc = Column(String, nullable=False)
    so_tin_chi = Column(Integer, nullable=False)
    mo_ta = Column(String, nullable=True)
