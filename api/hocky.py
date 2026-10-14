from datetime import date, datetime

from fastapi import APIRouter, HTTPException

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from models.hocky import HocKy
from schemas.academic import HocKyResponse, HocKyUpdate

router = APIRouter(prefix="/hoc-ky", tags=["Học kỳ"])


@router.get("/", response_model=list[HocKyResponse])
def list_semesters(db: DbSession, _user: CurrentUser):
    return db.query(HocKy).all()


@router.put("/{ma}", response_model=HocKyResponse)
def update_semester(ma: str, payload: HocKyUpdate, db: DbSession, _user: AdminUser):
    item = db.get(HocKy, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy học kỳ.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        if value is None:
            raise HTTPException(422, "Không được bỏ trống thông tin học kỳ.")
        setattr(
            item,
            key,
            value.strftime("%Y-%m-%d %H:%M:%S")
            if isinstance(value, datetime)
            else value.isoformat()
            if isinstance(value, date)
            else value,
        )
    commit_changes(db)
    db.refresh(item)
    return item
