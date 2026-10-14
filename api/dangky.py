from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session

from api.dependencies import CurrentUser, DbSession, commit_changes
from models.dangky import DangKy
from models.giangvien import GiangVien
from models.lop import LopHocPhan
from models.sinhvien import SinhVien
from schemas.academic import DangKyInput, DangKyResponse
from services.dkmh import DangKyService

router = APIRouter(prefix="/dang-ky", tags=["Đăng ký"])


def own_student(db: Session, user) -> SinhVien:
    student = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
    if user.vai_tro != "SINH_VIEN" or student is None:
        raise HTTPException(403, "Chỉ sinh viên được thao tác đăng ký của mình.")
    return student


@router.get("/", response_model=list[DangKyResponse])
def list_registrations(db: DbSession, user: CurrentUser):
    query = db.query(DangKy)
    if user.vai_tro == "SINH_VIEN":
        query = query.filter_by(ma_sinh_vien=own_student(db, user).ma_sinh_vien)
    elif user.vai_tro == "GIAO_VIEN":
        query = (
            query.join(LopHocPhan, LopHocPhan.ma_lop_hoc_phan == DangKy.ma_lop_hoc_phan)
            .join(GiangVien, GiangVien.ma_giao_vien == LopHocPhan.ma_giao_vien)
            .filter(GiangVien.ma_nguoi_dung == user.ma_nguoi_dung)
        )
    return query.all()


@router.post("/", response_model=DangKyResponse, status_code=201)
def register(payload: DangKyInput, db: DbSession, user: CurrentUser):
    student = own_student(db, user)
    return DangKyService.dang_ky_mon_hoc(
        db, student.ma_sinh_vien, payload.ma_lop_hoc_phan
    )


def change_state(ma: str, target: str, db: Session, user):
    student = own_student(db, user)
    item = db.get(DangKy, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy đăng ký.")
    if item.ma_sinh_vien != student.ma_sinh_vien:
        raise HTTPException(403, "Không được thay đổi đăng ký của sinh viên khác.")
    if item.trang_thai == target:
        raise HTTPException(409, "Đăng ký đã ở trạng thái yêu cầu.")
    item.trang_thai = target
    commit_changes(db)
    db.refresh(item)
    return item


@router.put("/{ma}/huy", response_model=DangKyResponse)
def cancel(ma: str, db: DbSession, user: CurrentUser):
    return change_state(ma, "DA_HUY", db, user)


@router.put("/{ma}/dang-ky-lai", response_model=DangKyResponse)
def reactivate(ma: str, db: DbSession, user: CurrentUser):
    return change_state(ma, "DANG_KY", db, user)
