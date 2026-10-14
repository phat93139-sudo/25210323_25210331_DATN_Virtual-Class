import uuid

from fastapi import HTTPException
from sqlalchemy.orm import Session

from api.dependencies import commit_changes
from models.dangky import DangKy


class DangKyService:
    @staticmethod
    def dang_ky_mon_hoc(db: Session, ma_sv: str, ma_lhp: str) -> DangKy:
        existing = (
            db.query(DangKy)
            .filter_by(ma_sinh_vien=ma_sv, ma_lop_hoc_phan=ma_lhp)
            .first()
        )
        if existing is not None:
            raise HTTPException(
                409, "Đăng ký đã tồn tại; dùng chức năng đăng ký lại nếu đã hủy."
            )
        registration = DangKy(
            ma_dang_ky="DK_" + uuid.uuid4().hex,
            ma_sinh_vien=ma_sv,
            ma_lop_hoc_phan=ma_lhp,
            trang_thai="DANG_KY",
        )
        db.add(registration)
        # The trigger checks capacity in the same write transaction, not a preflight count.
        commit_changes(db)
        db.refresh(registration)
        return registration
