import uuid
from fastapi import APIRouter, HTTPException, Request
from sqlalchemy import func

from api.dependencies import (
    BearerCredentials,
    CurrentUser,
    DbSession,
    commit_changes,
    create_session,
    database_scope,
    invalidate_sessions,
    protect_demo_account,
    session_lock,
    sessions,
)
from core.security import hash_password, verify_password
from models.giangvien import GiangVien
from models.nguoidung import NguoiDung
from models.sinhvien import SinhVien
from schemas.auth_schema import LoginRequest, LoginResponse, PasswordChange, YeuCauDangKy

router = APIRouter(prefix="/auth", tags=["Xác thực"])


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: DbSession, request: Request):
    user = (
        db.query(NguoiDung)
        .filter(func.lower(NguoiDung.ten_dang_nhap) == payload.ten_dang_nhap.lower())
        .first()
    )
    if user is None or not verify_password(payload.mat_khau, user.mat_khau_ma_hoa):
        raise HTTPException(401, "Tên đăng nhập hoặc mật khẩu không chính xác.")
    if user.trang_thai != "HOAT_DONG":
        raise HTTPException(401, "Tài khoản đã bị khóa.")
    role = user.vai_tro
    target = {
        "GIAO_VIEN": "teacher.html",
        "SINH_VIEN": "student.html",
    }[role]
    student = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    teacher = db.query(GiangVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    token, expiry = create_session(user.ma_nguoi_dung, database_scope(db))
    return LoginResponse(
        ma_nguoi_dung=user.ma_nguoi_dung,
        ten_dang_nhap=user.ten_dang_nhap,
        vai_tro=role,
        redirect_url=f"{request.scope.get('root_path', '')}/frontend/{target}",
        access_token=token,
        expires_at=expiry,
        ma_sinh_vien=student.ma_sinh_vien if student else None,
        ma_giao_vien=teacher.ma_giao_vien if teacher else None,
    )

@router.post("/register", status_code=201)
def register(payload: YeuCauDangKy, db:DbSession):
    tenDN = db.query(NguoiDung).filter(func.lower(NguoiDung.ten_dang_nhap) == payload.ten_dang_nhap.lower()).first()
    mail = None
    if payload.email is not None:
        mail = db.query(NguoiDung).filter(func.lower(NguoiDung.email) == payload.email.lower()).first()
    if tenDN is not None or mail is not None:
        raise HTTPException(409, "Tên đăng nhập hoặc email đã tồn tại")
    nguoi_dung = NguoiDung(
        ma_nguoi_dung = "ND_" + uuid.uuid4().hex,   
        ten_dang_nhap = payload.ten_dang_nhap,
        mat_khau_ma_hoa = hash_password(payload.mat_khau),
        email = payload.email,
        vai_tro = "SINH_VIEN"
        )
    db.add(nguoi_dung)
    commit_changes(db, flush_only=True)

    sinh_vien = SinhVien(
        ma_sinh_vien = "SV_" + uuid.uuid4().hex,
        ma_nguoi_dung = nguoi_dung.ma_nguoi_dung,
        ho_ten = payload.ho_ten,
    )
    db.add(sinh_vien)
    commit_changes(db)
    return{"message": "Đăng ký thành công !"}

@router.post("/logout")
def logout(_user: CurrentUser, credentials: BearerCredentials):
    if credentials is None:
        raise HTTPException(401, "Cần đăng nhập.")
    with session_lock:
        sessions.pop(credentials.credentials, None)
    return {"message": "Đã đăng xuất."}


@router.put("/doi-mat-khau")
def change_password(payload: PasswordChange, user: CurrentUser, db: DbSession):
    if not verify_password(payload.mat_khau_cu, user.mat_khau_ma_hoa):
        raise HTTPException(401, "Mật khẩu cũ không chính xác.")
    protect_demo_account(db, user)
    user.mat_khau_ma_hoa = hash_password(payload.mat_khau_moi)
    commit_changes(db)
    invalidate_sessions(user.ma_nguoi_dung, database_scope(db))
    return {"message": "Đã đổi mật khẩu. Vui lòng đăng nhập lại."}

