from typing import Literal

from pydantic import BaseModel, ConfigDict


class GiangVienResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_giao_vien: str
    ma_nguoi_dung: str
    ho_ten: str
    email: str | None = None
    so_dien_thoai: str | None = None
    chuyen_mon: str | None = None
    trang_thai: Literal["DANG_CONG_TAC", "TAM_NGHI", "NGHI_VIEC"]
