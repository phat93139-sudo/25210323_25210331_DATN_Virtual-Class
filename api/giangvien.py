from fastapi import APIRouter, HTTPException

from api.dependencies import AdminUser, CurrentUser, DbSession
from models.giangvien import GiangVien
from schemas.giang_vien_schema import GiangVienResponse

router = APIRouter(prefix="/giang-vien", tags=["Giảng Viên"])


@router.get("/", response_model=list[GiangVienResponse])
def list_teachers(db: DbSession, _user: AdminUser):
    return db.query(GiangVien).all()


@router.get("/me", response_model=GiangVienResponse)
def my_profile(db: DbSession, user: CurrentUser):
    teacher = db.query(GiangVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if teacher is None:
        raise HTTPException(404, "Tài khoản chưa có hồ sơ giảng viên.")
    return teacher


@router.get("/{ma_gv}", response_model=GiangVienResponse)
def get_teacher(ma_gv: str, db: DbSession, user: CurrentUser):
    teacher = db.get(GiangVien, ma_gv)
    if teacher is None:
        raise HTTPException(404, "Không tìm thấy giảng viên.")
    if (
        user.vai_tro not in ("ADMIN", "QUAN_LY")
        and teacher.ma_nguoi_dung != user.ma_nguoi_dung
    ):
        raise HTTPException(403, "Không được xem hồ sơ giảng viên khác.")
    return teacher
