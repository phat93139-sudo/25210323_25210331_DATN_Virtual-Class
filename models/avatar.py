from sqlalchemy import Column, ForeignKey, Integer, String
from core.database import Base

class Avatar(Base):
    __tablename__= "AVATAR"
    ma_nguoi_dung = Column(
        String,
        ForeignKey("NGUOI_DUNG.ma_nguoi_dung"),
        nullable=False,
        primary_key = True,
    )
    mau_nhan_vat = Column(String, nullable=False)
    kieu_toc = Column(String, nullable=True)
    mau_toc = Column(String, nullable=False)
    deo_kinh = Column(Integer, nullable=False)
    cap_nhat_luc = Column(String, nullable=False)
    
