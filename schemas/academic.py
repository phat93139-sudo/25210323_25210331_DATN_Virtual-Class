from datetime import date, datetime, time
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from schemas.auth_schema import Name


class AcademicSchema(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)


class MonHocCreate(AcademicSchema):
    ma_mon_hoc: Name
    ten_mon_hoc: Name
    so_tin_chi: int = Field(strict=True, gt=0)
    mo_ta: str | None = None


class MonHocUpdate(AcademicSchema):
    ten_mon_hoc: Name | None = None
    so_tin_chi: int | None = Field(default=None, strict=True, gt=0)
    mo_ta: str | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Phải cung cấp ít nhất một trường để cập nhật.")

        if "ten_mon_hoc" in self.model_fields_set and self.ten_mon_hoc is None:
            raise ValueError("ten_mon_hoc không được null.")

        if "so_tin_chi" in self.model_fields_set and self.so_tin_chi is None:
            raise ValueError("so_tin_chi không được null.")

        return self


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


class HocKyCreate(AcademicSchema):
    ma_hoc_ky: Name
    ten_hoc_ky: Name
    nam_hoc: Name
    ngay_bat_dau: date
    ngay_ket_thuc: date
    trang_thai: Literal["MO", "DONG"] = "DONG"
    ngay_mo_dang_ky: datetime
    ngay_dong_dang_ky: datetime
    han_nhap_sua_diem: datetime

    @field_validator("ngay_mo_dang_ky", "ngay_dong_dang_ky", "han_nhap_sua_diem")
    @classmethod
    def local_datetime(cls, value: datetime) -> datetime:
        if value.tzinfo is not None or value.microsecond:
            raise ValueError(
                "Dùng thời gian Việt Nam không kèm offset, độ chính xác đến giây."
            )
        return value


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

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Phải cung cấp ít nhất một trường để cập nhật.")

        for field in self.model_fields_set:
            if getattr(self, field) is None:
                raise ValueError(f"{field} không được null.")

        return self


class LopResponse(AcademicSchema):
    ma_lop_hoc_phan: str
    ma_mon_hoc: str
    ma_hoc_ky: str
    ma_giao_vien: str
    ten_lop: str
    si_so_toi_da: int


class LopCreate(AcademicSchema):
    ma_lop_hoc_phan: Name
    ma_mon_hoc: Name
    ma_hoc_ky: Name
    ma_giao_vien: Name
    ten_lop: Name
    si_so_toi_da: int = Field(default=50, strict=True, gt=0)


class LopUpdate(AcademicSchema):
    ma_mon_hoc: Name | None = None
    ma_hoc_ky: Name | None = None
    ma_giao_vien: Name | None = None
    ten_lop: Name | None = None
    si_so_toi_da: int | None = Field(default=None, strict=True, gt=0)

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Phải cung cấp ít nhất một trường để cập nhật.")

        for field in self.model_fields_set:
            if getattr(self, field) is None:
                raise ValueError(f"{field} không được null.")

        return self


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


class LopDangKyResponse(LopResponse):
    ten_mon_hoc: str
    so_tin_chi: int
    ten_hoc_ky: str
    ten_giao_vien: str
    so_da_dang_ky: int
    ngay_mo_dang_ky: datetime
    ngay_dong_dang_ky: datetime


class SinhVienLopResponse(AcademicSchema):
    ma_dang_ky: str
    ma_sinh_vien: str
    ho_ten: str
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
