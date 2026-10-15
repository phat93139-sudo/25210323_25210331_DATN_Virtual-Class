from fastapi import APIRouter, HTTPException, Response, status

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from models.monhoc import MonHoc
from schemas.academic import MonHocCreate, MonHocResponse, MonHocUpdate

router = APIRouter(prefix="/mon-hoc", tags=["Môn học"])


@router.get("/", response_model=list[MonHocResponse])
def list_courses(db: DbSession, _user: CurrentUser):
    return db.query(MonHoc).all()


@router.get("/{ma}", response_model=MonHocResponse)
def get_course(ma: str, db: DbSession, _user: CurrentUser):
    course = db.get(MonHoc, ma)
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy môn học.",
        )
    return course


@router.post(
    "/",
    response_model=MonHocResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_course(payload: MonHocCreate, db: DbSession, _user: AdminUser):
    course = MonHoc(**payload.model_dump())
    db.add(course)
    commit_changes(db)
    db.refresh(course)
    return course


@router.put("/{ma}", response_model=MonHocResponse)
def update_course(
    ma: str,
    payload: MonHocUpdate,
    db: DbSession,
    _user: AdminUser,
):
    course = db.get(MonHoc, ma)
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy môn học.",
        )

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(course, field, value)

    commit_changes(db)
    db.refresh(course)
    return course


@router.delete(
    "/{ma}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
def delete_course(ma: str, db: DbSession, _user: AdminUser):
    course = db.get(MonHoc, ma)
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy môn học.",
        )

    db.delete(course)
    commit_changes(db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)