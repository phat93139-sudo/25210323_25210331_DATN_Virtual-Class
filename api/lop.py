from fastapi import APIRouter, HTTPException, Response
from sqlalchemy import func

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from models.dangky import DangKy
from models.giangvien import GiangVien
from models.hocky import HocKy
from models.lop import LopHocPhan
from models.monhoc import MonHoc
from models.sinhvien import SinhVien
from schemas.academic import (
    LopCreate,
    LopDangKyResponse,
    LopResponse,
    LopUpdate,
    SinhVienLopResponse,
)

router = APIRouter(prefix="/lop-hoc-phan", tags=["Lớp học phần"])


@router.get("/", response_model=list[LopResponse])
def list_classes(
    db: DbSession,
    _user: CurrentUser,
    ma_hoc_ky: str | None = None,
    ma_mon_hoc: str | None = None,
    ma_giao_vien: str | None = None,
):
    query = db.query(LopHocPhan)
    if _user.vai_tro == "GIAO_VIEN":
        query = query.join(
            GiangVien, GiangVien.ma_giao_vien == LopHocPhan.ma_giao_vien
        ).filter(GiangVien.ma_nguoi_dung == _user.ma_nguoi_dung)
    for column, value in (
        (LopHocPhan.ma_hoc_ky, ma_hoc_ky),
        (LopHocPhan.ma_mon_hoc, ma_mon_hoc),
        (LopHocPhan.ma_giao_vien, ma_giao_vien),
    ):
        if value is not None:
            query = query.filter(column == value)
    return query.all()


@router.get("/dang-ky-mo", response_model=list[LopDangKyResponse])
def list_open_registration_classes(db: DbSession, _user: CurrentUser):
    active_counts = (
        db.query(
            DangKy.ma_lop_hoc_phan.label("ma_lop_hoc_phan"),
            func.count(DangKy.ma_dang_ky).label("so_da_dang_ky"),
        )
        .filter(DangKy.trang_thai == "DANG_KY")
        .group_by(DangKy.ma_lop_hoc_phan)
        .subquery()
    )

    rows = (
        db.query(
            LopHocPhan.ma_lop_hoc_phan,
            LopHocPhan.ma_mon_hoc,
            LopHocPhan.ma_hoc_ky,
            LopHocPhan.ma_giao_vien,
            LopHocPhan.ten_lop,
            LopHocPhan.si_so_toi_da,
            MonHoc.ten_mon_hoc,
            MonHoc.so_tin_chi,
            HocKy.ten_hoc_ky,
            GiangVien.ho_ten.label("ten_giao_vien"),
            func.coalesce(active_counts.c.so_da_dang_ky, 0).label("so_da_dang_ky"),
            HocKy.ngay_mo_dang_ky,
            HocKy.ngay_dong_dang_ky,
        )
        .join(MonHoc, MonHoc.ma_mon_hoc == LopHocPhan.ma_mon_hoc)
        .join(HocKy, HocKy.ma_hoc_ky == LopHocPhan.ma_hoc_ky)
        .join(GiangVien, GiangVien.ma_giao_vien == LopHocPhan.ma_giao_vien)
        .outerjoin(
            active_counts,
            active_counts.c.ma_lop_hoc_phan == LopHocPhan.ma_lop_hoc_phan,
        )
        .filter(HocKy.trang_thai == "MO")
        .order_by(LopHocPhan.ma_lop_hoc_phan)
        .all()
    )
    return [dict(row._mapping) for row in rows]


@router.get("/{ma}", response_model=LopResponse)
def get_class(ma: str, db: DbSession, _user: CurrentUser):
    item = db.get(LopHocPhan, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy lớp.")

    if _user.vai_tro == "GIAO_VIEN":
        teacher = (
            db.query(GiangVien)
            .filter(
                GiangVien.ma_giao_vien == item.ma_giao_vien,
                GiangVien.ma_nguoi_dung == _user.ma_nguoi_dung,
            )
            .first()
        )
        if teacher is None:
            raise HTTPException(403, "Không được xem lớp không do mình phụ trách.")

    return item


@router.get("/{ma}/sinh-vien", response_model=list[SinhVienLopResponse])
def list_class_students(ma: str, db: DbSession, _user: CurrentUser):
    item = db.get(LopHocPhan, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy lớp.")

    if _user.vai_tro == "GIAO_VIEN":
        teacher = (
            db.query(GiangVien)
            .filter(
                GiangVien.ma_giao_vien == item.ma_giao_vien,
                GiangVien.ma_nguoi_dung == _user.ma_nguoi_dung,
            )
            .first()
        )
        if teacher is None:
            raise HTTPException(
                403, "Không được xem danh sách lớp không do mình phụ trách."
            )
    elif _user.vai_tro not in ("ADMIN", "QUAN_LY"):
        raise HTTPException(403, "Không có quyền xem danh sách sinh viên của lớp.")

    rows = (
        db.query(
            DangKy.ma_dang_ky,
            DangKy.ma_sinh_vien,
            SinhVien.ho_ten,
            DangKy.ngay_dang_ky,
            DangKy.trang_thai,
        )
        .join(SinhVien, SinhVien.ma_sinh_vien == DangKy.ma_sinh_vien)
        .filter(DangKy.ma_lop_hoc_phan == ma)
        .order_by(DangKy.ma_sinh_vien)
        .all()
    )
    return [dict(row._mapping) for row in rows]


@router.post("/", response_model=LopResponse, status_code=201)
def create_class(payload: LopCreate, db: DbSession, _user: AdminUser):
    item = LopHocPhan(**payload.model_dump())
    db.add(item)
    commit_changes(db)
    db.refresh(item)
    return item


@router.put("/{ma}", response_model=LopResponse)
def update_class(ma: str, payload: LopUpdate, db: DbSession, _user: AdminUser):
    item = db.get(LopHocPhan, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy lớp.")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)

    commit_changes(db)
    db.refresh(item)
    return item


@router.delete("/{ma}", status_code=204, response_class=Response)
def delete_class(ma: str, db: DbSession, _user: AdminUser):
    item = db.get(LopHocPhan, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy lớp.")

    db.delete(item)
    commit_changes(db)
    return Response(status_code=204)
