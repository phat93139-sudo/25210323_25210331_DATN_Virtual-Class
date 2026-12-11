from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

TrangThaiBuoi = Literal["CHO", "DANG_DIEN_RA", "KET_THUC"]

class BuoiHocCreate(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    ma_lop: str = Field(min_length=1)
    bat_dau_ngay: bool = False

class ThamGiaBuoiInput(BaseModel):
    model_config = ConfigDict(extra='forbid')
    so_ghe: int | None = Field(default=None, ge=1, le=30)

class DoiGheInput(BaseModel):
    model_config = ConfigDict(extra='forbid')
    so_ghe: int | None = Field(default=None, ge=1, le=30)

class BuoiHocResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_buoi: str
    ma_lop: str
    nguoi_mo: str
    trang_thai: TrangThaiBuoi
    tao_luc: str
    bat_dau: str | None = None
    ket_thuc: str | None = None

class ThamGiaBuoiResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_tham_gia: str
    ma_buoi: str
    ma_nguoi_dung: str
    so_ghe: int | None = None
    vao_luc: str
    roi_luc: str | None = None
