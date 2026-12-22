from pydantic import BaseModel, ConfigDict, Field

class LopCreate(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    ten_lop: str = Field(min_length=1, max_length=100)

class ThamGiaLop(BaseModel):
    model_config = ConfigDict(extra='forbid')
    ma_moi: str = Field(pattern=r"^[A-Z0-9]{6}$")

class LopResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_lop: str
    ten_lop: str
    ten_giao_vien: str = ""
    ma_giao_vien: str
    ma_moi: str
    tao_luc: str

class TVResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ma_sinh_vien: str
    ho_ten: str = ""
    tham_gia_luc: str