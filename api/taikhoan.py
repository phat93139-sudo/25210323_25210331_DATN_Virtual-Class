from fastapi import APIRouter, HTTPException

from api.dependencies import (
    AdminUser,
    DbSession,
    commit_changes,
    database_scope,
    invalidate_sessions,
    protect_demo_account,
)
from core.security import hash_password
from models.nguoidung import NguoiDung
from schemas.taikhoan import (
    TaiKhoanDatLaiMatKhauInput,
    TaiKhoanResponse,
    TaiKhoanTrangThaiInput,
)

router = APIRouter(prefix="/tai-khoan", tags=["Tài khoản"])


@router.get("/", response_model=list[TaiKhoanResponse])
def list_accounts(db: DbSession, _user: AdminUser):
    return db.query(NguoiDung).order_by(NguoiDung.ten_dang_nhap).all()


@router.put("/{ma}/trang-thai", response_model=TaiKhoanResponse)
def update_account_status(
    ma: str,
    payload: TaiKhoanTrangThaiInput,
    db: DbSession,
    user: AdminUser,
):
    account = db.get(NguoiDung, ma)
    if account is None:
        raise HTTPException(404, "Không tìm thấy tài khoản.")

    target = "HOAT_DONG" if payload.hoat_dong else "BI_KHOA"

    if account.ma_nguoi_dung == user.ma_nguoi_dung and target == "BI_KHOA":
        raise HTTPException(409, "Không được tự khóa tài khoản của mình.")

    if account.trang_thai != target:
        protect_demo_account(db, account)

    if account.trang_thai != target:
        account.trang_thai = target
        commit_changes(db)

    if target == "BI_KHOA":
        invalidate_sessions(account.ma_nguoi_dung, database_scope(db))

    db.refresh(account)
    return account


@router.put("/{ma}/dat-lai-mat-khau")
def reset_account_password(
    ma: str,
    payload: TaiKhoanDatLaiMatKhauInput,
    db: DbSession,
    user: AdminUser,
):
    account = db.get(NguoiDung, ma)
    if account is None:
        raise HTTPException(404, "Không tìm thấy tài khoản.")

    if account.ma_nguoi_dung == user.ma_nguoi_dung:
        raise HTTPException(
            409,
            "Dùng chức năng Đổi mật khẩu để thay đổi mật khẩu của chính mình.",
        )

    protect_demo_account(db, account)
    account.mat_khau_ma_hoa = hash_password(payload.mat_khau_moi)
    commit_changes(db)
    invalidate_sessions(account.ma_nguoi_dung, database_scope(db))

    return {"message": "Đã đặt lại mật khẩu và thu hồi các phiên của tài khoản."}
