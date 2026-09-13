from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from Schemas.sinh_vien_schema import SinhVienResponse
from Models.Svien import SinhVien

router = APIRouter(prefix="/sinh-vien", tags=["Sinh Viên"])

@router.get("/{ma_sv}", response_model=SinhVienResponse)
def get_sinh_vien(ma_sv: int, db: Session = Depends(get_db)):
    sv = db.query(SinhVien).filter(SinhVien.ma_sinh_vien == ma_sv).first()
    if not sv:
        raise HTTPException(status_code=404, detail="Không tìm thấy sinh viên")
    return sv