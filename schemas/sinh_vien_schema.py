from pydantic import BaseModel
from datetime import date
from typing import Optional

class SinhVienBase(BaseModel):
    ho_ten: str
    ngay_sinh: date
    so_dien_thoai: Optional[str] = None
    dia_chi: Optional[str] = None

class SinhVienCreate(SinhVienBase):
    ma_nguoi_dung: int

class SinhVienResponse(SinhVienBase):
    ma_sinh_vien: int
    trang_thai: str

    class Config:
        from_attributes = True