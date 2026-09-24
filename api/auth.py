from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from core.database import get_db
from models.nguoidung import NguoiDung

router = APIRouter(prefix="/auth", tags=["Xác thực"])

class LoginRequest(BaseModel):
    ten_dang_nhap: str
    mat_khau: str

class LoginResponse(BaseModel):
    ma_nguoi_dung: int
    ten_dang_nhap: str
    vai_tro: str
    redirect_url: str

@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(NguoiDung).filter(
        NguoiDung.ten_dang_nhap == payload.ten_dang_nhap.strip()
    ).first()

    if not user or str(user.mat_khau_ma_hoa) != str(payload.mat_khau):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Tên đăng nhập hoặc mật khẩu không chính xác"
        )

    role = user.vai_tro.upper()
    if role in ["QUAN_LY", "ADMIN"]:
        target_page = "admin.html"
    elif role in ["GIAO_VIEN", "GIANG_VIEN"]:
        target_page = "teacher.html"
    else:
        target_page = "student.html"

    return {
        "ma_nguoi_dung": user.ma_nguoi_dung,
        "ten_dang_nhap": user.ten_dang_nhap,
        "vai_tro": user.vai_tro,
        "redirect_url": target_page
    }