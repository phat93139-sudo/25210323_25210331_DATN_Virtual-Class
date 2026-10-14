from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from schemas.auth_schema import Name

StudentStatus = Literal["DANG_HOC", "BAO_LUU", "TOT_NGHIEP", "THOI_HOC"]


class SinhVienBase(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    ho_ten: Name
    ngay_sinh: date | None = None
    so_dien_thoai: str | None = None
    dia_chi: str | None = None
    trang_thai: StudentStatus = "DANG_HOC"


class SinhVienCreate(SinhVienBase):
    ma_sinh_vien: Name
    ten_dang_nhap: Name
    mat_khau: str = Field(min_length=8, max_length=1024)
    email: str | None = None


class SinhVienResponse(SinhVienBase):
    ma_sinh_vien: str
    ma_nguoi_dung: str
    email: str | None = None
