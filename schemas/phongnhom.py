from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

TrangThaiPhong = Literal["MO", "DONG"]
MAU_HEX = r"^#[0-9A-Fa-f]{6}$"


class PhongNhomCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    ma_buoi: str = Field(min_length=1)
    ten_phong: str = Field(min_length=1, max_length=100)
    mau_nhom: str = Field(pattern=MAU_HEX)
    ma_nhom_truong: str | None = None
    thoi_luong_phut: int | None = Field(default=None, ge=1, le=240)


class PhongNhomUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    ten_phong: str | None = Field(default=None, min_length=1, max_length=100)
    mau_nhom: str | None = Field(default=None, pattern=MAU_HEX)
    ma_nhom_truong: str | None = None
    thoi_luong_phut: int | None = Field(default=None, ge=1, le=240)


class ThanhVienNhomInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    ma_nguoi_dung: str = Field(min_length=1)
    so_ghe: int | None = Field(default=None, ge=1, le=6)


class DoiGheNhomInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    so_ghe: int | None = Field(default=None, ge=1, le=6)


class PhongNhomResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_phong: str
    ma_buoi: str
    ten_phong: str
    mau_nhom: str
    ma_nhom_truong: str | None = None
    thoi_luong_phut: int | None = None
    trang_thai: TrangThaiPhong
    tao_luc: str
    dong_luc: str | None = None


class ThanhVienNhomResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_phong: str
    ma_nguoi_dung: str
    so_ghe: int | None = None
