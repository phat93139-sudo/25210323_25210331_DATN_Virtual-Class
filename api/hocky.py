from datetime import date, datetime

from fastapi import APIRouter, HTTPException, Response

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from models.hocky import HocKy
from schemas.academic import HocKyCreate, HocKyResponse, HocKyUpdate

router = APIRouter(prefix="/hoc-ky", tags=["Học kỳ"])


def semester_values(payload: HocKyCreate | HocKyUpdate) -> dict:
    values = payload.model_dump(exclude_unset=True)
    for key, value in values.items():
        if isinstance(value, datetime):
            values[key] = value.strftime("%Y-%m-%d %H:%M:%S")
        elif isinstance(value, date):
            values[key] = value.isoformat()
    return values


@router.get("/", response_model=list[HocKyResponse])
def list_semesters(db: DbSession, _user: CurrentUser):
    return db.query(HocKy).all()


@router.get("/{ma}", response_model=HocKyResponse)
def get_semester(ma: str, db: DbSession, _user: CurrentUser):
    item = db.get(HocKy, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy học kỳ.")
    return item


@router.post("/", response_model=HocKyResponse, status_code=201)
def create_semester(payload: HocKyCreate, db: DbSession, _user: AdminUser):
    values = semester_values(payload)
    values["trang_thai"] = payload.trang_thai
    item = HocKy(**values)
    db.add(item)
    commit_changes(db)
    db.refresh(item)
    return item


@router.put("/{ma}", response_model=HocKyResponse)
def update_semester(ma: str, payload: HocKyUpdate, db: DbSession, _user: AdminUser):
    item = db.get(HocKy, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy học kỳ.")

    for key, value in semester_values(payload).items():
        setattr(item, key, value)

    commit_changes(db)
    db.refresh(item)
    return item


@router.delete("/{ma}", status_code=204, response_class=Response)
def delete_semester(ma: str, db: DbSession, _user: AdminUser):
    item = db.get(HocKy, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy học kỳ.")

    db.delete(item)
    commit_changes(db)
    return Response(status_code=204)