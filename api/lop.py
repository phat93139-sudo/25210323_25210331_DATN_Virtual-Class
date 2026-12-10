import secrets
import string
import uuid

from fastapi import APIRouter, HTTPException
from api.dependencies import CurrentUser, DbSession, commit_changes
from models.giangvien import GiangVien
from models.lop import Lop, ThanhVienLop
from models.sinhvien import SinhVien
from schemas.lop import LopCreate, LopResponse, ThamGiaLop

router = APIRouter(prefix="/lop", tags=["Lớp học"])

KY_TU = string.ascii_uppercase + string.digits

def sinh_ma_moi(db) -> str:
    while True:
        ma = "".join(secrets.choice(KY_TU) for _ in range(6))
        if db.query(Lop).filter_by(ma_moi=ma).first() is None:
            return ma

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

@router.post("/", response_model=LopResponse, status_code=201)
def tao_lop(payload: LopCreate, db: DbSession, user: CurrentUser):
    gv = lay_giang_vien(db, user)
    lop = Lop(
        ma_lop="LOP_" + uuid.uuid4().hex,
        ten_lop=payload.ten_lop,
        ma_giao_vien=gv.ma_giao_vien,
        ma_moi=sinh_ma_moi(db)
    )
    db.add(lop)
    commit_changes(db)
    db.refresh(lop)
    return lop

@router.get("/ma-lop", response_model=LopResponse)
def xem_lop(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = db.get(lop, ma_lop)
    if lop is None:
        raise HTTPException(404, "Không tìm thấy calớp")
    
