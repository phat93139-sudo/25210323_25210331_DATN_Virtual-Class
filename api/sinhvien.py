import uuid

from fastapi import APIRouter, HTTPException, Response
from sqlalchemy import func
from sqlalchemy.orm import Session

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from core.security import hash_password
from models.giangvien import GiangVien
from models.monhoc import MonHoc
from models.nguoidung import NguoiDung
from models.sinhvien import SinhVien
from schemas.sinh_vien_schema import SinhVienBase, SinhVienCreate, SinhVienResponse

router = APIRouter(prefix="/sinh-vien", tags=["Sinh Viên"])


def student_response(student: SinhVien, db: Session) -> SinhVienResponse:
    account = db.get(NguoiDung, student.ma_nguoi_dung)
    response = SinhVienResponse.model_validate(student)
    response.email = account.email
    return response


@router.get("/thong-ke/tong-quan")
def stats(db: DbSession, _user: AdminUser):
    return {
        "tong_sinh_vien": db.query(func.count(SinhVien.ma_sinh_vien)).scalar(),
        "tong_giang_vien": db.query(func.count(GiangVien.ma_giao_vien)).scalar(),
        "tong_mon_hoc": db.query(func.count(MonHoc.ma_mon_hoc)).scalar(),
    }


@router.get("/", response_model=list[SinhVienResponse])
def list_students(db: DbSession, _user: AdminUser):
    return [student_response(student, db) for student in db.query(SinhVien).all()]


@router.get("/me", response_model=SinhVienResponse)
def my_profile(db: DbSession, user: CurrentUser):
    student = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if student is None:
        raise HTTPException(404, "Tài khoản chưa có hồ sơ sinh viên.")
    return student_response(student, db)


@router.get("/{ma_sv}", response_model=SinhVienResponse)
def get_student(ma_sv: str, db: DbSession, user: CurrentUser):
    student = db.get(SinhVien, ma_sv)
    if student is None:
        raise HTTPException(404, "Không tìm thấy sinh viên.")
    if (
        user.vai_tro not in ("ADMIN", "QUAN_LY")
        and student.ma_nguoi_dung != user.ma_nguoi_dung
    ):
        raise HTTPException(403, "Không được xem hồ sơ sinh viên khác.")
    return student_response(student, db)


@router.post("/", response_model=SinhVienResponse, status_code=201)
def create_student(payload: SinhVienCreate, db: DbSession, _user: AdminUser):
    account = NguoiDung(
        ma_nguoi_dung="ND_" + uuid.uuid4().hex,
        ten_dang_nhap=payload.ten_dang_nhap,
        mat_khau_ma_hoa=hash_password(payload.mat_khau),
        email=payload.email,
        vai_tro="SINH_VIEN",
        trang_thai="HOAT_DONG",
    )
    values = payload.model_dump(
        mode="json", exclude={"ten_dang_nhap", "mat_khau", "email"}
    )
    student = SinhVien(**values, ma_nguoi_dung=account.ma_nguoi_dung)
    db.add(account)
    # Ensure the account is inserted before the profile role trigger runs.
    commit_changes(db, flush_only=True)
    db.add(student)
    commit_changes(db)
    db.refresh(student)
    return student_response(student, db)


@router.put("/{ma_sv}", response_model=SinhVienResponse)
def update_student(ma_sv: str, payload: SinhVienBase, db: DbSession, _user: AdminUser):
    student = db.get(SinhVien, ma_sv)
    if student is None:
        raise HTTPException(404, "Không tìm thấy sinh viên.")
    for key, value in payload.model_dump(mode="json", exclude_unset=True).items():
        setattr(student, key, value)
    commit_changes(db)
    db.refresh(student)
    return student_response(student, db)


@router.delete("/{ma_sv}", status_code=204)
def delete_student(ma_sv: str, db: DbSession, _user: AdminUser):
    student = db.get(SinhVien, ma_sv)
    if student is None:
        raise HTTPException(404, "Không tìm thấy sinh viên.")
    db.delete(student)
    commit_changes(db)
    return Response(status_code=204)
