from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from typing import List, Optional
from core.database import get_db
from schemas.sinh_vien_schema import SinhVienResponse
from models.sinhvien import SinhVien
from models.giangvien import GiangVien


router = APIRouter(prefix="/sinh-vien", tags=["Sinh Viên"])

class SinhVienUpdate(BaseModel):
    ho_ten: str
    ngay_sinh: Optional[str] = None
    so_dien_thoai: Optional[str] = None
    dia_chi: Optional[str] = None
    trang_thai: Optional[str] = "Đang học"

@router.get("/thong-ke/tong-quan")
def get_dashboard_stats(db: Session = Depends(get_db)):
    tong_sv = db.query(func.count(SinhVien.ma_sinh_vien)).scalar() or 0
    tong_gv = db.query(func.count(GiangVien.ma_giao_vien)).scalar() or 0
    return {
        "tong_sinh_vien": tong_sv,
        "tong_giang_vien": tong_gv,
        "tong_mon_hoc": 13 # Số môn học đã nạp
    }

@router.get("/", response_model=List[SinhVienResponse])
def get_all_sinh_vien(db: Session = Depends(get_db)):
    return db.query(SinhVien).all()

@router.get("/{ma_sv}", response_model=SinhVienResponse)
def get_sinh_vien(ma_sv: int, db: Session = Depends(get_db)):
    sv = db.query(SinhVien).filter(
        or_(SinhVien.ma_nguoi_dung == ma_sv, SinhVien.ma_sinh_vien == ma_sv)
    ).first()
    if not sv:
        raise HTTPException(status_code=404, detail="Không tìm thấy sinh viên")
    return sv

@router.put("/{ma_sv}", response_model=SinhVienResponse)
def update_sinh_vien(ma_sv: int, payload: SinhVienUpdate, db: Session = Depends(get_db)):
    sv = db.query(SinhVien).filter(
        or_(SinhVien.ma_sinh_vien == ma_sv, SinhVien.ma_nguoi_dung == ma_sv)
    ).first()
    
    if not sv:
        raise HTTPException(status_code=404, detail="Không tìm thấy sinh viên")
    
    sv.ho_ten = payload.ho_ten
    sv.ngay_sinh = payload.ngay_sinh
    sv.so_dien_thoai = payload.so_dien_thoai
    if payload.dia_chi is not None:
        sv.dia_chi = payload.dia_chi
    sv.trang_thai = payload.trang_thai

    db.commit()
    db.refresh(sv)
    return sv

@router.delete("/{ma_sv}")
def delete_sinh_vien(ma_sv: int, db: Session = Depends(get_db)):
    sv = db.query(SinhVien).filter(
        or_(SinhVien.ma_sinh_vien == ma_sv, SinhVien.ma_nguoi_dung == ma_sv)
    ).first()

    if not sv:
        raise HTTPException(status_code=404, detail="Không tìm thấy sinh viên")

    db.delete(sv)
    db.commit()
    return {"message": "Xóa sinh viên thành công", "ma_sinh_vien": ma_sv}