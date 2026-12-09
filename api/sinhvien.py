from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session

from api.dependencies import CurrentUser, DbSession
from models.nguoidung import NguoiDung
from models.sinhvien import SinhVien
from schemas.sinh_vien_schema import SinhVienResponse

router = APIRouter(prefix="/sinh-vien", tags=["Sinh Viên"])


def student_response(student: SinhVien, db: Session) -> SinhVienResponse:
    account = db.get(NguoiDung, student.ma_nguoi_dung)
    response = SinhVienResponse.model_validate(student)
    response.email = account.email
    return response


@router.get("/me", response_model=SinhVienResponse)
def my_profile(db: DbSession, user: CurrentUser):
    student = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if student is None:
        raise HTTPException(404, "Tài khoản chưa có hồ sơ sinh viên.")
    return student_response(student, db)

