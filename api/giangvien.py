from fastapi import APIRouter, HTTPException

from api.dependencies import CurrentUser, DbSession, commit_changes
from models.giangvien import GiangVien
from schemas.giang_vien_schema import GVProfileUpdate, GiangVienResponse

router = APIRouter(prefix="/giang-vien", tags=["Giảng Viên"])

def getProfile(db: DbSession, user: CurrentUser) -> GiangVien:
    if user.vai_tro != "GIAO_VIEN":
        raise HTTPException(403, "Chỉ giảng viên được thao tác")
    teacher = db.query(GiangVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if teacher is None:
        raise HTTPException(404, "Tài khoản không tồn tại")
    return teacher

@router.get("/me", response_model=GiangVienResponse)
def my_profile(db: DbSession, user: CurrentUser):
    teacher = getProfile(db, user)
    return teacher

@router.put("/me", response_model=GiangVienResponse)
def updateProfile(db: DbSession, user: CurrentUser, payload: GVProfileUpdate):
    teacher = getProfile(db, user)

    for field, value in payload.model_dump(exclude_unset=True, mode="json").items():
        setattr(teacher, field, value)

    commit_changes(db)
    db.refresh(teacher)
    return teacher