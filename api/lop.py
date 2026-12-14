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


@router.get("/cua-toi",response_model=list[LopResponse])
def lop_cua_toi(db: DbSession, user:CurrentUser):
    if user.vai_tro == "GIAO_VIEN":
        gv = lay_giang_vien(db, user)
        return db.query(Lop).filter_by(ma_giao_vien=gv.ma_giao_vien).all()
    
    else: 
        sv = lay_sinh_vien(db, user)
        return db.query(Lop).join(ThanhVienLop, ThanhVienLop.ma_lop == Lop.ma_lop).filter(ThanhVienLop.ma_sinh_vien == sv.ma_sinh_vien).all()

@router.post("/tham-gia", response_model=LopResponse, status_code=201)
def tham_gia_lop(payload: ThamGiaLop, db: DbSession, user: CurrentUser):
    sv = lay_sinh_vien(db, user)
    lop = db.query(Lop).filter_by(ma_moi = ThamGiaLop.ma_moi).first()
    if lop is None:
        raise HTTPException(404, "Mã mời không tồn tại hoặc đã hết hạn")
    if db.get(ThanhVienLop, (lop.ma_lop, sv.ma_sinh_vien)) is not None:
        raise HTTPException(409, "Bạn đã ở trong lớp này")

    tvl = ThanhVienLop(ma_lop=lop.ma_lop, ma_sinh_vien=sv.ma_sinh_vien)
    db.add(tvl)
    commit_changes(db)
    db.refresh(tvl)
    return lop

@router.get("/{ma_lop}", response_model=LopResponse)
def xem_lop(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = db.get(Lop, ma_lop)

    if lop is None:
        raise HTTPException(404, "Không tìm thấy lớp")

    if user.vai_tro == "GIAO_VIEN":
        gv = lay_giang_vien(db, user)
        if lop.ma_giao_vien == gv.ma_giao_vien:
            return lop
        else: raise HTTPException(403, "Thầy/Cô không giảng dạy lớp này")

    if user.vai_tro == "SINH_VIEN":
        sv = lay_sinh_vien(db, user)
        if db.get(ThanhVienLop, (lop.ma_lop, sv.ma_sinh_vien)) is not None:
            return lop
        else: raise HTTPException(403, "Bạn không thuộc lớp này")    
