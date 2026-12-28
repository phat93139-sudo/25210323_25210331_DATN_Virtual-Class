import secrets
import string
import uuid

from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException
from api.dependencies import CurrentUser, DbSession, commit_changes, lay_giang_vien, lay_sinh_vien
from models.giangvien import GiangVien
from models.sinhvien import SinhVien
from models.buoihoc import BuoiHocTrucTuyen, ThamGiaBuoi
from models.lop import Lop, ThanhVienLop
from schemas.lop import LopCreate, LopResponse, TVResponse, ThamGiaLop

router = APIRouter(prefix="/lop", tags=["Lớp học"])

KY_TU = string.ascii_uppercase + string.digits

def sinh_ma_moi(db) -> str:
    while True:
        ma = "".join(secrets.choice(KY_TU) for _ in range(6))
        if db.query(Lop).filter_by(ma_moi=ma).first() is None:
            return ma

def closeAttendance(ma_lop: str, db: DbSession, ma_nguoi_dung: str):
    now = datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M:%S")
    ds = (db.query(ThamGiaBuoi).join(BuoiHocTrucTuyen, BuoiHocTrucTuyen.ma_buoi == ThamGiaBuoi.ma_buoi)
                          .filter(BuoiHocTrucTuyen.ma_lop == ma_lop,
                                  ThamGiaBuoi.ma_nguoi_dung == ma_nguoi_dung,
                                  ThamGiaBuoi.roi_luc.is_(None))).all()
    for tg in ds:
        tg.roi_luc = now

def haveClass(ma_lop: str, db: DbSession) -> bool:
    ds = db.query(BuoiHocTrucTuyen).filter(BuoiHocTrucTuyen.ma_lop == ma_lop).first()
    return ds is not None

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
    return lop_response(lop, db)


@router.get("/cua-toi",response_model=list[LopResponse])
def lop_cua_toi(db: DbSession, user:CurrentUser):
    if user.vai_tro == "GIAO_VIEN":
        gv = lay_giang_vien(db, user)
        dsLop = db.query(Lop).filter_by(ma_giao_vien=gv.ma_giao_vien).all()
        return [lop_response(l, db) for l in dsLop]
    
    else: 
        sv = lay_sinh_vien(db, user)
        dsLop = db.query(Lop).join(ThanhVienLop, ThanhVienLop.ma_lop == Lop.ma_lop).filter(ThanhVienLop.ma_sinh_vien == sv.ma_sinh_vien).all()
        return [lop_response(l, db) for l in dsLop]

@router.post("/tham-gia", response_model=LopResponse, status_code=201)
def tham_gia_lop(payload: ThamGiaLop, db: DbSession, user: CurrentUser):
    sv = lay_sinh_vien(db, user)
    lop = db.query(Lop).filter_by(ma_moi = payload.ma_moi).first()
    if lop is None:
        raise HTTPException(404, "Mã mời không tồn tại hoặc đã hết hạn")
    if db.get(ThanhVienLop, (lop.ma_lop, sv.ma_sinh_vien)) is not None:
        raise HTTPException(409, "Bạn đã ở trong lớp này")

    tvl = ThanhVienLop(ma_lop=lop.ma_lop, ma_sinh_vien=sv.ma_sinh_vien)
    db.add(tvl)
    commit_changes(db)
    return lop_response(lop, db)

def canView(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = db.get(Lop, ma_lop)

    if lop is None: raise HTTPException(404, "Không tìm thấy lớp")

    if user.vai_tro == "GIAO_VIEN":
        gv = lay_giang_vien(db, user)
        if lop.ma_giao_vien != gv.ma_giao_vien:
            raise HTTPException(403, "Bạn không giảng dạy lớp này")
    
    if user.vai_tro == "SINH_VIEN":
        sv = lay_sinh_vien(db, user)
        if db.get(ThanhVienLop, (lop.ma_lop, sv.ma_sinh_vien)) is None:
            raise HTTPException(403, "Bạn không thuộc lớp này")
    return lop

def teacherClass(ma_lop: str, db: DbSession, user: CurrentUser):
    if user.vai_tro != "GIAO_VIEN": 
        raise HTTPException(403, "Chỉ giảng viên mới thực hiện được thao tác này")
    gv = lay_giang_vien(db ,user)
    lop = db.get(Lop, ma_lop)
    
    if lop is None: 
        raise HTTPException(404, "Không tìm thấy lớp")

    if lop.ma_giao_vien != gv.ma_giao_vien:
        raise HTTPException(403, "Bạn không giảng dạy lớp này")
    return lop

@router.get("/{ma_lop}", response_model=LopResponse)
def xem_lop(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = canView(ma_lop, db, user)
    return lop_response(lop, db)

@router.get("/{ma_lop}/thanh-vien", response_model=list[TVResponse])
def DsThanhVien(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = canView(ma_lop, db, user)
    ds = db.query(ThanhVienLop).filter_by(ma_lop=lop.ma_lop).all()
    return [TV_response(l, db) for l in ds]

@router.delete("/{ma_lop}/thanh-vien/{ma_sinh_vien}")
def xoaSVien(ma_lop: str, ma_sinh_vien: str, db: DbSession, user: CurrentUser):
    lop = teacherClass(ma_lop, db, user)
    sv = db.get(ThanhVienLop, (lop.ma_lop, ma_sinh_vien))
    if sv is None:
        raise HTTPException(404, "Sinh viên không thuộc lớp này")
    user_code = db.get(SinhVien, ma_sinh_vien)
    closeAttendance(ma_lop, db, user_code.ma_nguoi_dung)
    db.delete(sv)
    commit_changes(db)
    return {"message": "Đã xóa sinh viên"}

@router.delete("/{ma_lop}/roi-lop")
def leaveRoom(ma_lop: str, db: DbSession, user: CurrentUser):
    sv = lay_sinh_vien(db, user)
    tv = db.get(ThanhVienLop, (ma_lop, sv.ma_sinh_vien))

    if tv is None: raise HTTPException(404, "Bạn không thuộc lớp này")
    closeAttendance(ma_lop, db, sv.ma_nguoi_dung)
    db.delete(tv)
    commit_changes(db)
    return {"message": "Đã rời khỏi lớp"}

@router.put("/{ma_lop}", response_model=LopResponse)
def changeName(ma_lop: str, db: DbSession, user: CurrentUser, payload: LopCreate):
    lop = teacherClass(ma_lop, db, user)
    lop.ten_lop = payload.ten_lop
    commit_changes(db)
    db.refresh(lop)
    return lop_response(lop, db)

@router.post("/{ma_lop}/doi-ma-moi", response_model=LopResponse)
def changeInviteCode(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = teacherClass(ma_lop, db, user)
    lop.ma_moi = sinh_ma_moi(db)
    commit_changes(db)
    db.refresh(lop)
    return lop_response(lop, db)

@router.delete("/{ma_lop}")
def deleteClass(ma_lop: str, db: DbSession, user: CurrentUser):
    lop = teacherClass(ma_lop, db, user)
    if haveClass(ma_lop, db):
        raise HTTPException(409, "Không thể xóa lớp đã có buổi học !")
    db.query(ThanhVienLop).filter_by(ma_lop=lop.ma_lop).delete()
    db.delete(lop)
    commit_changes(db)
    return {"message": "Đã xóa lớp"}

def lop_response(lop: Lop, db: DbSession) -> LopResponse:
    gv = db.get(GiangVien, lop.ma_giao_vien)
    response = LopResponse.model_validate(lop)
    response.ten_giao_vien = ""
    if gv: 
        response.ten_giao_vien = gv.ho_ten
    return response

def TV_response(tv: ThanhVienLop, db: DbSession) -> TVResponse:
    sv = db.get(SinhVien, tv.ma_sinh_vien)
    response = TVResponse.model_validate(tv)
    response.ho_ten = ""
    if sv:
        response.ho_ten = sv.ho_ten
    return response
 