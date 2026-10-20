from pydantic import BaseModel, ConfigDict, Field


class TaiKhoanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ma_nguoi_dung: str
    ten_dang_nhap: str
    email: str | None
    vai_tro: str
    trang_thai: str


class TaiKhoanTrangThaiInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    hoat_dong: bool = Field(strict=True)


class TaiKhoanDatLaiMatKhauInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    mat_khau_moi: str = Field(min_length=8, max_length=1024)
