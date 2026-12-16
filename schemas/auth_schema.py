from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ten_dang_nhap: Name
    mat_khau: str = Field(min_length=1, max_length=1024)


class LoginResponse(BaseModel):
    ma_nguoi_dung: str
    ten_dang_nhap: str
    vai_tro: str
    redirect_url: str
    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    ma_sinh_vien: str | None = None
    ma_giao_vien: str | None = None


class PasswordChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mat_khau_cu: str = Field(min_length=1, max_length=1024)
    mat_khau_moi: str = Field(min_length=8, max_length=1024)

class YeuCauDangKy(BaseModel):
    model_config = ConfigDict(extra='forbid')
    ten_dang_nhap : Name
    mat_khau : str = Field(min_length=8, max_length=1024)
    ho_ten: Name
    email: str | None = Field(default=None, min_length=3, max_length=254)
