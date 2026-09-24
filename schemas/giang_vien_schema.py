from pydantic import BaseModel
from typing import Optional

class GiangVienResponse(BaseModel):
    ma_giao_vien: int
    ma_nguoi_dung: Optional[int] = None
    ho_ten: str
    email: str
    so_dien_thoai: Optional[str] = None
    chuyen_mon: Optional[str] = None
    trang_thai: Optional[str] = "Đang công tác"

    class Config:
        from_attributes = True