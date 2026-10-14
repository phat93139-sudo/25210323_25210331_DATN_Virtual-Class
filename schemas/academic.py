from datetime import date, datetime, time
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from schemas.auth_schema import Name


class AcademicSchema(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)


class MonHocResponse(AcademicSchema):
    ma_mon_hoc: str
    ten_mon_hoc: str
    so_tin_chi: int
    mo_ta: str | None = None


class HocKyResponse(AcademicSchema):
    ma_hoc_ky: str
    ten_hoc_ky: str
    nam_hoc: str
    ngay_bat_dau: date
    ngay_ket_thuc: date
    trang_thai: Literal["MO", "DONG"]
    ngay_mo_dang_ky: datetime
    ngay_dong_dang_ky: datetime
    han_nhap_sua_diem: datetime


class HocKyUpdate(AcademicSchema):
    ten_hoc_ky: Name | None = None
    nam_hoc: Name | None = None
    ngay_bat_dau: date | None = None
    ngay_ket_thuc: date | None = None
    trang_thai: Literal["MO", "DONG"] | None = None
    ngay_mo_dang_ky: datetime | None = None
    ngay_dong_dang_ky: datetime | None = None
    han_nhap_sua_diem: datetime | None = None

    @field_validator("ngay_mo_dang_ky", "ngay_dong_dang_ky", "han_nhap_sua_diem")
    @classmethod
    def local_datetime(cls, value):
        if value is not None and (value.tzinfo is not None or value.microsecond):
            raise ValueError(
                "Dùng thời gian Việt Nam không kèm offset, độ chính xác đến giây."
            )
        return value


class LopResponse(AcademicSchema):
    ma_lop_hoc_phan: str
    ma_mon_hoc: str
    ma_hoc_ky: str
    ma_giao_vien: str
    ten_lop: str
    si_so_toi_da: int


class LopUpdate(AcademicSchema):
    ma_mon_hoc: Name | None = None
    ma_hoc_ky: Name | None = None
    ma_giao_vien: Name | None = None
    ten_lop: Name | None = None
    si_so_toi_da: int | None = Field(default=None, gt=0)


class LichInput(AcademicSchema):
    ma_lop_hoc_phan: Name
    phong_hoc: Name
    thu: int = Field(ge=2, le=8)
    gio_bat_dau: time
    gio_ket_thuc: time
    ngay_ap_dung_tu: date
    ngay_ap_dung_den: date

    @field_validator("gio_bat_dau", "gio_ket_thuc")
    @classmethod
    def local_time(cls, value: time) -> time:
        if value.tzinfo is not None or value.second or value.microsecond:
            raise ValueError("Giờ học phải có định dạng HH:MM, không kèm múi giờ.")
        return value


class LichResponse(LichInput):
    ma_lich_hoc: str


class DangKyInput(AcademicSchema):
    ma_lop_hoc_phan: Name


class DangKyResponse(AcademicSchema):
    ma_dang_ky: str
    ma_sinh_vien: str
    ma_lop_hoc_phan: str
    ngay_dang_ky: datetime
    trang_thai: Literal["DANG_KY", "DA_HUY"]


class DiemInput(AcademicSchema):
    diem_bai_tap: float | None = Field(default=None, ge=0, le=10)
    diem_giua_ky: float | None = Field(default=None, ge=0, le=10)
    diem_cuoi_ky: float | None = Field(default=None, ge=0, le=10)


class DiemCreate(DiemInput):
    ma_dang_ky: Name


class DiemResponse(DiemCreate):
    ma_diem: str
    diem_tong_ket: float | None
