import uuid

from fastapi import APIRouter, HTTPException, Response

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from core.security import hash_password
from models.giangvien import GiangVien
from models.nguoidung import NguoiDung
from schemas.giang_vien_schema import (
    GiangVienCreate,
    GiangVienResponse,
    GiangVienUpdate,
)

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


@router.post("/", response_model=GiangVienResponse, status_code=201)
def create_teacher(payload: GiangVienCreate, db: DbSession, _user: AdminUser):
    account = NguoiDung(
        ma_nguoi_dung="ND_" + uuid.uuid4().hex,
        ten_dang_nhap=payload.ten_dang_nhap,
        mat_khau_ma_hoa=hash_password(payload.mat_khau),
        email=payload.email,
        vai_tro="GIAO_VIEN",
        trang_thai="HOAT_DONG",
    )
    values = payload.model_dump(exclude={"ten_dang_nhap", "mat_khau"})
    teacher = GiangVien(**values, ma_nguoi_dung=account.ma_nguoi_dung)

    db.add(account)
    commit_changes(db, flush_only=True)
    db.add(teacher)
    commit_changes(db)
    db.refresh(teacher)
    return teacher


@router.put("/{ma_gv}", response_model=GiangVienResponse)
def update_teacher(
    ma_gv: str,
    payload: GiangVienUpdate,
    db: DbSession,
    _user: AdminUser,
):
    teacher = db.get(GiangVien, ma_gv)
    if teacher is None:
        raise HTTPException(404, "Không tìm thấy giảng viên.")

    values = payload.model_dump(exclude_unset=True)

    if "email" in values:
        account = db.get(NguoiDung, teacher.ma_nguoi_dung)
        if account is None:
            raise HTTPException(
                500, "Hồ sơ giảng viên không có tài khoản liên kết hợp lệ."
            )
        account.email = values["email"]

    for key, value in values.items():
        setattr(teacher, key, value)

    commit_changes(db)
    db.refresh(teacher)
    return teacher


@router.delete("/{ma_gv}", status_code=204, response_class=Response)
def delete_teacher(ma_gv: str, db: DbSession, _user: AdminUser):
    teacher = db.get(GiangVien, ma_gv)
    if teacher is None:
        raise HTTPException(404, "Không tìm thấy giảng viên.")

    db.delete(teacher)
    commit_changes(db)
    return Response(status_code=204)