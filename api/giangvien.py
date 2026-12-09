import uuid

from fastapi import APIRouter, HTTPException

from api.dependencies import CurrentUser, DbSession
from models.giangvien import GiangVien
from schemas.giang_vien_schema import GiangVienResponse

router = APIRouter(prefix="/giang-vien", tags=["Giảng Viên"])

@router.get("/me", response_model=GiangVienResponse)
def my_profile(db: DbSession, user: CurrentUser):
    teacher = db.query(GiangVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if teacher is None:
        raise HTTPException(404, "Tài khoản chưa có hồ sơ giảng viên.")
    return teacher

