from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

MauNhanVat = Literal["student_base", "student_female", "teacher"]
KieuToc = Literal[
    "hair_bob", "hair_curly", "hair_curtaintwopart", "hair_layered",
    "hair_long", "hair_maleshort", "hair_malesidepart", "hair_ponytail",
    "hair_short", "hair_shoulder", "hair_sidebangs", "hair_slickback",
    "hair_straightbangs", "hair_twintails",
]

class AvatarInput(BaseModel):
    model_config = ConfigDict(extra='forbid')
    mau_nhan_vat: MauNhanVat
    kieu_toc: KieuToc | None = None
    mau_toc: str = Field(default="#3B2A20", pattern=r"^#[0-9A-Fa-f]{6}$")
    deo_kinh: bool = False

class AvatarResponse(AvatarInput):
    model_config = ConfigDict(from_attributes=True)
    ma_nguoi_dung: str
    cap_nhat_luc: str   
