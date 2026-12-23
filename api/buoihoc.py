import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from api.dependencies import (
    CurrentUser,
    DbSession,
    commit_changes,
    lay_giang_vien,
    lay_sinh_vien,
)
from models.buoihoc import BuoiHocTrucTuyen, ThamGiaBuoi
from models.lop import Lop, ThanhVienLop
from schemas.buoihoc import (
    BuoiHocCreate,
    BuoiHocResponse,
    DoiGheInput,
    ThamGiaBuoiInput,
    ThamGiaBuoiResponse,
)

router = APIRouter(prefix="/buoi-hoc", tags=["Buổi học"])


# --- mấy hàm phụ dùng chung ---

def gio_hien_tai() -> str:
    return datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M:%S")


def lay_lop(db, ma_lop: str) -> Lop:
    lop = db.get(Lop, ma_lop)
    if lop is None:
        raise HTTPException(404, "Không tìm thấy lớp.")
    return lop


def lay_buoi(db, ma_buoi: str) -> BuoiHocTrucTuyen:
    buoi = db.get(BuoiHocTrucTuyen, ma_buoi)
    if buoi is None:
        raise HTTPException(404, "Không tìm thấy buổi học.")
    return buoi


def kiem_tra_gv_cua_lop(db, ma_lop: str, user) -> Lop:
    # check role gv trước để sv khỏi dò mã lớp
    gv = lay_giang_vien(db, user)
    lop = lay_lop(db, ma_lop)
    if lop.ma_giao_vien != gv.ma_giao_vien:
        raise HTTPException(403, "Thầy/Cô không giảng dạy lớp này.")
    return lop


def kiem_tra_thanh_vien_lop(db, ma_lop: str, user) -> Lop:
    # tìm lớp trước để trả đúng 404
    lop = lay_lop(db, ma_lop)
    if user.vai_tro == "GIAO_VIEN":
        gv = lay_giang_vien(db, user)
        if lop.ma_giao_vien != gv.ma_giao_vien:
            raise HTTPException(403, "Thầy/Cô không giảng dạy lớp này.")
        return lop
    if user.vai_tro == "SINH_VIEN":
        sv = lay_sinh_vien(db, user)
        if db.get(ThanhVienLop, (lop.ma_lop, sv.ma_sinh_vien)) is None:
            raise HTTPException(403, "Bạn không thuộc lớp này.")
        return lop
    raise HTTPException(403, "Bạn không có quyền truy cập lớp này.")


def tim_tham_gia_hien_tai(db, ma_buoi: str, ma_nguoi_dung: str) -> ThamGiaBuoi | None:
    # roi_luc là None nghĩa là khứa này còn trong bủi
    return (
        db.query(ThamGiaBuoi)
        .filter(
            ThamGiaBuoi.ma_buoi == ma_buoi,
            ThamGiaBuoi.ma_nguoi_dung == ma_nguoi_dung,
            ThamGiaBuoi.roi_luc.is_(None),
        )
        .first()
    )


def lay_tham_gia_hien_tai(db, ma_buoi: str, ma_nguoi_dung: str) -> ThamGiaBuoi:
    tg = tim_tham_gia_hien_tai(db, ma_buoi, ma_nguoi_dung)
    if tg is None:
        raise HTTPException(404, "Bạn chưa có mặt trong buổi học này.")
    return tg


def kiem_tra_ghe(db, ma_buoi: str, user, so_ghe: int | None, bo_qua_ma_tg: str | None = None):
    if so_ghe is None:
        return
    if user.vai_tro == "GIAO_VIEN":
        raise HTTPException(409, "Giảng viên không được chọn ghế sinh viên.")
    query = db.query(ThamGiaBuoi).filter(
        ThamGiaBuoi.ma_buoi == ma_buoi,
        ThamGiaBuoi.so_ghe == so_ghe,
        ThamGiaBuoi.roi_luc.is_(None),
    )
    # lúc đổi ghế phải trừ chính mình ra chứ k lỡ trùng tang cmnl
    if bo_qua_ma_tg is not None:
        query = query.filter(ThamGiaBuoi.ma_tham_gia != bo_qua_ma_tg)
    if query.first() is not None:
        raise HTTPException(409, "Ghế này đã có người ngồi.")


# --- quản lý bủi học ---


@router.post("/", response_model=BuoiHocResponse, status_code=201)
def tao_buoi(payload: BuoiHocCreate, db: DbSession, user: CurrentUser):
    kiem_tra_gv_cua_lop(db, payload.ma_lop, user)
    # tối đa một lớp một bủi chưa kthuc
    buoi_dang_mo = (
        db.query(BuoiHocTrucTuyen)
        .filter(
            BuoiHocTrucTuyen.ma_lop == payload.ma_lop,
            BuoiHocTrucTuyen.trang_thai != "KET_THUC",
        )
        .first()
    )
    if buoi_dang_mo is not None:
        raise HTTPException(409, "Lớp này đang có buổi học chưa kết thúc.")

    # tao_luc để sqlite tự điền qua server_default
    buoi = BuoiHocTrucTuyen(
        ma_buoi="BH_" + uuid.uuid4().hex,
        ma_lop=payload.ma_lop,
        nguoi_mo=user.ma_nguoi_dung,
        trang_thai="DANG_DIEN_RA" if payload.bat_dau_ngay else "CHO",
        bat_dau=gio_hien_tai() if payload.bat_dau_ngay else None,
        ket_thuc=None,
    )
    db.add(buoi)
    commit_changes(db)
    db.refresh(buoi)
    return buoi


# đặt /lop/{ma_lop} trước /{ma_buoi} để tránh trùng route
@router.get("/lop/{ma_lop}", response_model=list[BuoiHocResponse])
def danh_sach_buoi(ma_lop: str, db: DbSession, user: CurrentUser):
    kiem_tra_thanh_vien_lop(db, ma_lop, user)
    return (
        db.query(BuoiHocTrucTuyen)
        .filter_by(ma_lop=ma_lop)
        .order_by(BuoiHocTrucTuyen.tao_luc.desc())
        .all()
    )


@router.get("/{ma_buoi}", response_model=BuoiHocResponse)
def xem_buoi(ma_buoi: str, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    return buoi


@router.patch("/{ma_buoi}/bat-dau", response_model=BuoiHocResponse)
def bat_dau_buoi(ma_buoi: str, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_gv_cua_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai != "CHO":
        raise HTTPException(409, "Chỉ bắt đầu được buổi đang ở trạng thái chờ.")
    buoi.trang_thai = "DANG_DIEN_RA"
    buoi.bat_dau = gio_hien_tai()
    commit_changes(db)
    db.refresh(buoi)
    return buoi


@router.patch("/{ma_buoi}/ket-thuc", response_model=BuoiHocResponse)
def ket_thuc_buoi(ma_buoi: str, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_gv_cua_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC":
        raise HTTPException(409, "Buổi học đã kết thúc.")

    now = gio_hien_tai()
    buoi.trang_thai = "KET_THUC"
    buoi.ket_thuc = now
    # chốt giờ rời cho mấy khứa còn đang trong b
    db.query(ThamGiaBuoi).filter(
        ThamGiaBuoi.ma_buoi == ma_buoi,
        ThamGiaBuoi.roi_luc.is_(None),
    ).update({"roi_luc": now}, synchronize_session=False)
    # chưa có models/phongnhom.py nên tạm chạy sql thuần đóng phòng nhóm đang mở
    db.execute(
        text(
            "UPDATE PHONG_NHOM SET trang_thai = 'DONG', dong_luc = :now "
            "WHERE ma_buoi = :buoi AND trang_thai = 'MO'"
        ),
        {"now": now, "buoi": ma_buoi},
    )
    commit_changes(db)
    db.refresh(buoi)
    return buoi


# --- tham za bủi và chỗ ngồi ---


@router.post("/{ma_buoi}/tham-gia", response_model=ThamGiaBuoiResponse, status_code=201)
def tham_gia_buoi(ma_buoi: str, payload: ThamGiaBuoiInput, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC":
        raise HTTPException(409, "Buổi học đã kết thúc.")

    if tim_tham_gia_hien_tai(db, ma_buoi, user.ma_nguoi_dung) is not None:
        raise HTTPException(409, "Bạn đang ở trong buổi học này.")

    kiem_tra_ghe(db, ma_buoi, user, payload.so_ghe)
    # vao_luc để sqlite tự điền qua server_default
    tg = ThamGiaBuoi(
        ma_tham_gia="TG_" + uuid.uuid4().hex,
        ma_buoi=ma_buoi,
        ma_nguoi_dung=user.ma_nguoi_dung,
        so_ghe=payload.so_ghe,
        roi_luc=None,
    )
    db.add(tg)
    commit_changes(db)
    db.refresh(tg)
    return tg


@router.get("/{ma_buoi}/thanh-vien", response_model=list[ThamGiaBuoiResponse])
def danh_sach_tham_gia(ma_buoi: str, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    return (
        db.query(ThamGiaBuoi)
        .filter(ThamGiaBuoi.ma_buoi == ma_buoi, ThamGiaBuoi.roi_luc.is_(None))
        .order_by(ThamGiaBuoi.so_ghe.asc())
        .all()
    )


@router.patch("/{ma_buoi}/doi-ghe", response_model=ThamGiaBuoiResponse)
def doi_ghe(ma_buoi: str, payload: DoiGheInput, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC":
        raise HTTPException(409, "Buổi học đã kết thúc.")

    tg = lay_tham_gia_hien_tai(db, ma_buoi, user.ma_nguoi_dung)
    kiem_tra_ghe(db, ma_buoi, user, payload.so_ghe, bo_qua_ma_tg=tg.ma_tham_gia)
    tg.so_ghe = payload.so_ghe
    commit_changes(db)
    db.refresh(tg)
    return tg


@router.post("/{ma_buoi}/roi", response_model=ThamGiaBuoiResponse)
def roi_buoi(ma_buoi: str, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    tg = lay_tham_gia_hien_tai(db, ma_buoi, user.ma_nguoi_dung)
    # chỉ ghi giờ rời chớ hong xóa dòng để giữ lịch sử điểm danh
    tg.roi_luc = gio_hien_tai()
    commit_changes(db)
    db.refresh(tg)
    return tg
