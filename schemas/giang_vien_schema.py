from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from schemas.auth_schema import Name


class GiangVienResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_giao_vien: str
    ma_nguoi_dung: str
    ho_ten: str
    email: str | None = None
    so_dien_thoai: str | None = None
    chuyen_mon: str | None = None
    trang_thai: Literal["DANG_CONG_TAC", "TAM_NGHI", "NGHI_VIEC"]


class GiangVienCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ma_giao_vien: Name
    ho_ten: Name
    ten_dang_nhap: Name
    mat_khau: str = Field(min_length=8, max_length=1024)
    email: str | None = None
    so_dien_thoai: str | None = None
    chuyen_mon: str | None = None
    trang_thai: Literal["DANG_CONG_TAC", "TAM_NGHI", "NGHI_VIEC"] = "DANG_CONG_TAC"


class GiangVienUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ho_ten: Name | None = None
    email: str | None = None
    so_dien_thoai: str | None = None
    chuyen_mon: str | None = None
    trang_thai: Literal["DANG_CONG_TAC", "TAM_NGHI", "NGHI_VIEC"] | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Phải cung cấp ít nhất một trường để cập nhật.")

        if "ho_ten" in self.model_fields_set and self.ho_ten is None:
            raise ValueError("ho_ten không được null.")

        if "trang_thai" in self.model_fields_set and self.trang_thai is None:
            raise ValueError("trang_thai không được null.")

        return self