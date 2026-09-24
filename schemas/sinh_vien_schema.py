from pydantic import BaseModel
from typing import Optional, Union
from datetime import date

class SinhVienBase(BaseModel):
    ho_ten: str
    ngay_sinh: Optional[Union[date, str]] = None
    so_dien_thoai: Optional[str] = None
    dia_chi: Optional[str] = None

class SinhVienCreate(SinhVienBase):
    ma_nguoi_dung: int

class SinhVienResponse(SinhVienBase):
    ma_sinh_vien: int
    ma_nguoi_dung: Optional[int] = None
    trang_thai: Optional[str] = "Đang học"

    class Config:
        from_attributes = True