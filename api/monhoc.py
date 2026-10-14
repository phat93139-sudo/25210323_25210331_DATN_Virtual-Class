from fastapi import APIRouter

from api.dependencies import CurrentUser, DbSession
from models.monhoc import MonHoc
from schemas.academic import MonHocResponse

router = APIRouter(prefix="/mon-hoc", tags=["Môn học"])


@router.get("/", response_model=list[MonHocResponse])
def list_courses(db: DbSession, _user: CurrentUser):
    return db.query(MonHoc).all()
