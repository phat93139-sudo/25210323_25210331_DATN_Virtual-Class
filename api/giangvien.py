from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List
from core.database import get_db
from schemas.giang_vien_schema import GiangVienResponse
from models.giangvien import GiangVien

router = APIRouter(prefix="/giang-vien", tags=["Giảng Viên"])

@router.get("/", response_model=List[GiangVienResponse])
def get_all_giang_vien(db: Session = Depends(get_db)):
    return db.query(GiangVien).all()

@router.get("/{ma_gv}", response_model=GiangVienResponse)
def get_giang_vien(ma_gv: int, db: Session = Depends(get_db)):
    gv = db.query(GiangVien).filter(
        or_(GiangVien.ma_nguoi_dung == ma_gv, GiangVien.ma_giao_vien == ma_gv)
    ).first()
    if not gv:
        raise HTTPException(status_code=404, detail="Không tìm thấy giảng viên")
    return gv