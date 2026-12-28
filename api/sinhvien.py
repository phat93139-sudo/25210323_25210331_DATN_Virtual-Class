from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session

from api.dependencies import CurrentUser, DbSession, commit_changes
from models.nguoidung import NguoiDung
from models.sinhvien import SinhVien
from schemas.sinh_vien_schema import SinhVienResponse, SVProfileUpdate

router = APIRouter(prefix="/sinh-vien", tags=["Sinh Viên"])


def student_response(student: SinhVien, db: Session) -> SinhVienResponse:
    account = db.get(NguoiDung, student.ma_nguoi_dung)
    response = SinhVienResponse.model_validate(student)
    response.email = account.email
    return response

def getProfile(db: DbSession, user: CurrentUser) -> SinhVien:
    if user.vai_tro != "SINH_VIEN":
        raise HTTPException(403, "Chỉ sinh viên được thao tác")
    student = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if student is None:
        raise HTTPException(404, "Tài khoản không tồn tại")
    return student

@router.get("/me", response_model=SinhVienResponse)
def my_profile(db: DbSession, user: CurrentUser):
    student = getProfile(db, user)
    return student_response(student, db)

@router.put("/me", response_model=SinhVienResponse)
def updateProfile(db: DbSession, user: CurrentUser, payload: SVProfileUpdate):
    student = getProfile(db, user)

    for field, value in payload.model_dump(exclude_unset=True, mode="json").items():
        setattr(student, field, value)
    
    commit_changes(db)
    db.refresh(student)
    return student_response(student, db)