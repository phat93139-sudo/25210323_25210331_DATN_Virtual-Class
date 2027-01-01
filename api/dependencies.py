import logging
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from threading import Lock
from typing import Annotated, TypeAlias

from models.giangvien import GiangVien
from models.sinhvien import SinhVien

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from core.database import get_db
from models.nguoidung import NguoiDung

logger = logging.getLogger(__name__)
bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class LoginSession:
    user_id: str
    expires_at: datetime
    database: str


sessions: dict[str, LoginSession] = {}
session_lock = Lock()
DbSession: TypeAlias = Annotated[Session, Depends(get_db)]
BearerCredentials: TypeAlias = Annotated[
    HTTPAuthorizationCredentials | None, Depends(bearer)
]


def database_scope(db: Session) -> str:
    return str(db.get_bind().engine.url)


def protect_demo_account(db: Session, user: NguoiDung):
    if db.info.get("demo") and user.ten_dang_nhap in (
        "admin",
        "gv01",
        "gv02",
        "sv01",
        "sv02",
        "sv03",
    ):
        raise HTTPException(
            403, "Tài khoản demo dùng chung không thể đổi mật khẩu hoặc khóa."
        )


def create_session(user_id: str, database: str) -> tuple[str, datetime]:
    now = datetime.now(timezone.utc)
    token = secrets.token_urlsafe(32)
    expiry = now + timedelta(hours=8)
    with session_lock:
        for old_token, session in list(sessions.items()):
            if session.expires_at <= now:
                del sessions[old_token]
        sessions[token] = LoginSession(user_id, expiry, database)
    return token, expiry


def invalidate_sessions(user_id: str, database: str):
    with session_lock:
        for token, session in list(sessions.items()):
            if session.user_id == user_id and session.database == database:
                del sessions[token]

def user_from_token(token: str, db: Session) -> NguoiDung | None:
    with session_lock:
        session = sessions.get(token)
    if (
        session is None
        or session.expires_at <= datetime.now(timezone.utc)
        or session.database != database_scope(db)
    ):
        return None
    user = db.get(NguoiDung, session.user_id)
    if user is None or user.trang_thai != "HOAT_DONG":
        invalidate_sessions(session.user_id, session.database)
        return None
    return user

def current_user(credentials: BearerCredentials, db: DbSession) -> NguoiDung:
    if credentials is None:
        raise HTTPException(
            401, "Cần đăng nhập.", headers={"WWW-Authenticate": "Bearer"}
        )
    user = user_from_token(credentials.credentials, db)
    if user is None:
        raise HTTPException(401, "Phiên đăng nhập đã hết hạn")
    return user

CurrentUser: TypeAlias = Annotated[NguoiDung, Depends(current_user)]


def lay_giang_vien(db, user) -> GiangVien:
    gv = db.query(GiangVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if gv is None:
        raise HTTPException(403, "Chỉ giảng viên được thao tác.")
    return gv

def lay_sinh_vien(db, user) -> SinhVien:
    sv = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if sv is None:
        raise HTTPException(403, "Chỉ sinh viên được thao tác.")
    return sv

def commit_changes(db: Session, *, flush_only: bool = False):
    try:
        if flush_only:
            db.flush()
        else:
            db.commit()
    except IntegrityError as error:
        db.rollback()
        logger.warning("Database rejected write: %s", error.orig)
        message = str(error.orig)
        if "FOREIGN KEY" in message:
            detail = "Dữ liệu đang được tham chiếu hoặc mã tham chiếu không hợp lệ."
        elif "UNIQUE" in message:
            detail = "Mã định danh, tài khoản hoặc bản ghi đã tồn tại."
        elif "CHECK" in message or "NOT NULL" in message:
            detail = "Dữ liệu không đáp ứng ràng buộc của hệ thống."
        else:
            detail = "Thao tác bị từ chối: " + message
        raise HTTPException(409, detail) from error
    except OperationalError as error:
        db.rollback()
        if "locked" not in str(error.orig).lower():
            raise
        logger.warning("Database write lock timeout")
        raise HTTPException(409, "Database đang bận; vui lòng thử lại.") from error
