import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session

from api.dependencies import CurrentUser, DbSession, commit_changes
from models.dangky import DangKy
from models.diem import Diem
from models.giangvien import GiangVien
from models.hocky import HocKy
from models.lop import LopHocPhan
from models.sinhvien import SinhVien
from schemas.academic import DiemCreate, DiemInput, DiemResponse

router = APIRouter(prefix="/diem", tags=["Điểm"])


def require_teacher(db: Session, user, registration_id: str):
    registration = db.get(DangKy, registration_id)
    if registration is None:
        raise HTTPException(404, "Không tìm thấy đăng ký.")
    teacher = (
        db.query(GiangVien)
        .join(LopHocPhan, LopHocPhan.ma_giao_vien == GiangVien.ma_giao_vien)
        .filter(
            LopHocPhan.ma_lop_hoc_phan == registration.ma_lop_hoc_phan,
            GiangVien.ma_nguoi_dung == user.ma_nguoi_dung,
        )
        .first()
    )
    if user.vai_tro != "GIAO_VIEN" or teacher is None:
        raise HTTPException(403, "Chỉ giảng viên phụ trách lớp được nhập/sửa điểm.")
    lesson = db.get(LopHocPhan, registration.ma_lop_hoc_phan)
    if lesson is None:
        raise HTTPException(404, "Không tìm thấy lớp học phần.")
    semester = db.get(HocKy, lesson.ma_hoc_ky)
    if semester is None:
        raise HTTPException(404, "Không tìm thấy học kỳ.")
    local_now = datetime.now(timezone(timedelta(hours=7))).replace(tzinfo=None)
    if registration.trang_thai != "DANG_KY":
        raise HTTPException(409, "Không được nhập điểm cho đăng ký đã hủy.")
    if local_now > datetime.strptime(semester.han_nhap_sua_diem, "%Y-%m-%d %H:%M:%S"):
        raise HTTPException(409, "Đã quá hạn nhập/sửa điểm.")


@router.get("/", response_model=list[DiemResponse])
def list_grades(db: DbSession, user: CurrentUser):
    query = db.query(Diem).join(DangKy, DangKy.ma_dang_ky == Diem.ma_dang_ky)
    if user.vai_tro == "SINH_VIEN":
        query = query.join(
            SinhVien, SinhVien.ma_sinh_vien == DangKy.ma_sinh_vien
        ).filter(SinhVien.ma_nguoi_dung == user.ma_nguoi_dung)
    elif user.vai_tro == "GIAO_VIEN":
        query = (
            query.join(LopHocPhan, LopHocPhan.ma_lop_hoc_phan == DangKy.ma_lop_hoc_phan)
            .join(GiangVien, GiangVien.ma_giao_vien == LopHocPhan.ma_giao_vien)
            .filter(GiangVien.ma_nguoi_dung == user.ma_nguoi_dung)
        )
    return query.all()


@router.post("/", response_model=DiemResponse, status_code=201)
def create_grade(payload: DiemCreate, db: DbSession, user: CurrentUser):
    require_teacher(db, user, payload.ma_dang_ky)
    item = Diem(ma_diem="D_" + uuid.uuid4().hex, **payload.model_dump())
    db.add(item)
    commit_changes(db)
    db.refresh(item)
    return item


@router.put("/{ma}", response_model=DiemResponse)
def update_grade(ma: str, payload: DiemInput, db: DbSession, user: CurrentUser):
    item = db.get(Diem, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy bộ điểm.")
    require_teacher(db, user, item.ma_dang_ky)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    commit_changes(db)
    db.refresh(item)
    return item
