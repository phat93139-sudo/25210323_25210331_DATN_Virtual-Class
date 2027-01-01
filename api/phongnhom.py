import uuid

from fastapi import APIRouter, HTTPException

from api.buoihoc import (
    gio_hien_tai,
    kiem_tra_gv_cua_lop,
    kiem_tra_thanh_vien_lop,
    lay_buoi,
)
from api.dependencies import CurrentUser, DbSession, commit_changes
from models.giangvien import GiangVien
from models.lop import Lop, ThanhVienLop
from models.nguoidung import NguoiDung
from models.phongnhom import PhongNhom, ThanhVienNhom
from models.sinhvien import SinhVien
from schemas.phongnhom import (
    DoiGheNhomInput,
    PhongNhomCreate,
    PhongNhomResponse,
    PhongNhomUpdate,
    ThanhVienNhomInput,
    ThanhVienNhomResponse,
)

router = APIRouter(prefix="/phong-nhom", tags=["Phòng nhóm"])


# --- mấy hàm phụ riêng của phòng nhóm ---

def lay_phong(db, ma_phong: str) -> PhongNhom:
    phong = db.get(PhongNhom, ma_phong)
    if phong is None:
        raise HTTPException(404, "Không tìm thấy phòng nhóm.")
    return phong


def kiem_tra_nguoi_dung_thuoc_lop(db, ma_lop: str, ma_nguoi_dung: str):
    # check coi khứa được thêm vô phòng hay làm nhóm trưởng có thuộc lớp này hong
    nd = db.get(NguoiDung, ma_nguoi_dung)
    if nd is None:
        raise HTTPException(404, "Không tìm thấy người dùng.")
    lop = db.get(Lop, ma_lop)
    if nd.vai_tro == "GIAO_VIEN":
        gv = db.query(GiangVien).filter_by(ma_nguoi_dung=ma_nguoi_dung).first()
        if gv is None or lop is None or lop.ma_giao_vien != gv.ma_giao_vien:
            raise HTTPException(409, "Người dùng này không thuộc lớp học của buổi.")
        return
    sv = db.query(SinhVien).filter_by(ma_nguoi_dung=ma_nguoi_dung).first()
    if sv is None or db.get(ThanhVienLop, (ma_lop, sv.ma_sinh_vien)) is None:
        raise HTTPException(409, "Người dùng này không thuộc lớp học của buổi.")


def kiem_tra_chua_o_phong_mo_khac(db, ma_buoi: str, ma_nguoi_dung: str):
    # một nhók chỉ đc ở tối đa 1 phòng đang mở trong cùng bủi th, ko dc phân thân
    dang_o_phong_khac = (
        db.query(ThanhVienNhom)
        .join(PhongNhom, PhongNhom.ma_phong == ThanhVienNhom.ma_phong)
        .filter(
            PhongNhom.ma_buoi == ma_buoi,
            PhongNhom.trang_thai == "MO",
            ThanhVienNhom.ma_nguoi_dung == ma_nguoi_dung,
        )
        .first()
    )
    if dang_o_phong_khac is not None:
        raise HTTPException(409, "Thành viên đang ở một phòng nhóm khác trong buổi học này.")


def kiem_tra_ghe_nhom(db, ma_phong: str, so_ghe: int | None, bo_qua_ma_nd: str | None = None):
    if so_ghe is None:
        return
    query = db.query(ThanhVienNhom).filter(
        ThanhVienNhom.ma_phong == ma_phong,
        ThanhVienNhom.so_ghe == so_ghe,
    )
    # lúc đổi ghế phải trừ chính mình ra chớ hong tự báo trùng nữa
    if bo_qua_ma_nd is not None:
        query = query.filter(ThanhVienNhom.ma_nguoi_dung != bo_qua_ma_nd)
    if query.first() is not None:
        raise HTTPException(409, "Ghế này trong phòng nhóm đã có người ngồi.")


# --- quản lý phòng nhóm ---


@router.post("/", response_model=PhongNhomResponse, status_code=201)
def tao_phong(payload: PhongNhomCreate, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, payload.ma_buoi)
    kiem_tra_gv_cua_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC":
        raise HTTPException(409, "Buổi học đã kết thúc.")

    trung_ten = (
        db.query(PhongNhom)
        .filter_by(ma_buoi=payload.ma_buoi, ten_phong=payload.ten_phong)
        .first()
    )
    if trung_ten is not None:
        raise HTTPException(409, "Tên phòng nhóm đã tồn tại trong buổi học này.")

    if payload.ma_nhom_truong is not None:
        kiem_tra_nguoi_dung_thuoc_lop(db, buoi.ma_lop, payload.ma_nhom_truong)
        kiem_tra_chua_o_phong_mo_khac(db, buoi.ma_buoi, payload.ma_nhom_truong)

    # tao_luc để sqlite tự điền qua server_default
    phong = PhongNhom(
        ma_phong="PN_" + uuid.uuid4().hex,
        ma_buoi=payload.ma_buoi,
        ten_phong=payload.ten_phong,
        mau_nhom=payload.mau_nhom,
        ma_nhom_truong=payload.ma_nhom_truong,
        thoi_luong_phut=payload.thoi_luong_phut,
        trang_thai="MO",
        dong_luc=None,
    )
    db.add(phong)
    if payload.ma_nhom_truong is not None:
        # flush phòng trước cho khớp khóa ngoại rồi nhét luôn nhóm trưởng vô phòng
        commit_changes(db, flush_only=True)
        db.add(
            ThanhVienNhom(
                ma_phong=phong.ma_phong,
                ma_nguoi_dung=payload.ma_nhom_truong,
                so_ghe=None,
            )
        )
    commit_changes(db)
    db.refresh(phong)
    return phong


# đặt /buoi/{ma_buoi} trước /{ma_phong} để tránh trùng route
@router.get("/buoi/{ma_buoi}", response_model=list[PhongNhomResponse])
def danh_sach_phong(ma_buoi: str, db: DbSession, user: CurrentUser):
    buoi = lay_buoi(db, ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    return (
        db.query(PhongNhom)
        .filter_by(ma_buoi=ma_buoi)
        .order_by(PhongNhom.tao_luc.asc())
        .all()
    )


@router.get("/{ma_phong}", response_model=PhongNhomResponse)
def xem_phong(ma_phong: str, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    return phong


@router.patch("/{ma_phong}", response_model=PhongNhomResponse)
def cap_nhat_phong(ma_phong: str, payload: PhongNhomUpdate, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_gv_cua_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC" or phong.trang_thai == "DONG":
        raise HTTPException(409, "Phòng nhóm hoặc buổi học đã đóng.")

    # gửi field nào thì sửa field đó chớ hong đè mất mấy cột cũ
    fields = payload.model_fields_set
    if "ten_phong" in fields and payload.ten_phong is not None:
        if payload.ten_phong != phong.ten_phong:
            trung_ten = (
                db.query(PhongNhom)
                .filter_by(ma_buoi=phong.ma_buoi, ten_phong=payload.ten_phong)
                .first()
            )
            if trung_ten is not None:
                raise HTTPException(409, "Tên phòng nhóm đã tồn tại trong buổi học này.")
            phong.ten_phong = payload.ten_phong

    if "mau_nhom" in fields and payload.mau_nhom is not None:
        phong.mau_nhom = payload.mau_nhom

    if "thoi_luong_phut" in fields:
        phong.thoi_luong_phut = payload.thoi_luong_phut

    if "ma_nhom_truong" in fields:
        if payload.ma_nhom_truong is None:
            phong.ma_nhom_truong = None
        else:
            # khứa nhóm trưởng mới phải đang nằm trong phòng này mới đc
            if db.get(ThanhVienNhom, (ma_phong, payload.ma_nhom_truong)) is None:
                raise HTTPException(409, "Nhóm trưởng phải là thành viên của phòng nhóm này.")
            phong.ma_nhom_truong = payload.ma_nhom_truong

    commit_changes(db)
    db.refresh(phong)
    return phong


@router.patch("/{ma_phong}/dong", response_model=PhongNhomResponse)
def dong_phong(ma_phong: str, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_gv_cua_lop(db, buoi.ma_lop, user)
    if phong.trang_thai == "DONG":
        raise HTTPException(409, "Phòng nhóm đã đóng.")
    phong.trang_thai = "DONG"
    phong.dong_luc = gio_hien_tai()
    commit_changes(db)
    db.refresh(phong)
    return phong


# --- thành viên nhóm zà chỗ ngồi (1..6) ---


@router.get("/{ma_phong}/thanh-vien", response_model=list[ThanhVienNhomResponse])
def danh_sach_thanh_vien_nhom(ma_phong: str, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    return (
        db.query(ThanhVienNhom)
        .filter_by(ma_phong=ma_phong)
        .order_by(ThanhVienNhom.so_ghe.asc())
        .all()
    )


@router.post("/{ma_phong}/thanh-vien", response_model=ThanhVienNhomResponse, status_code=201)
def them_thanh_vien_nhom(ma_phong: str, payload: ThanhVienNhomInput, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC" or phong.trang_thai == "DONG":
        raise HTTPException(409, "Phòng nhóm hoặc buổi học đã đóng.")

    #  gv thì phân khứa nào trong lớp vô cũng đc, sv tự vô lớp đc phân, kéo anh em vô thì k đc
    if user.vai_tro != "GIAO_VIEN" and payload.ma_nguoi_dung != user.ma_nguoi_dung:
        raise HTTPException(403, "Sinh viên chỉ được tự tham gia phòng nhóm cho chính mình.")

    kiem_tra_nguoi_dung_thuoc_lop(db, buoi.ma_lop, payload.ma_nguoi_dung)

    if db.get(ThanhVienNhom, (ma_phong, payload.ma_nguoi_dung)) is not None:
        raise HTTPException(409, "Thành viên đã ở trong phòng nhóm này.")

    kiem_tra_chua_o_phong_mo_khac(db, phong.ma_buoi, payload.ma_nguoi_dung)

    # phòng nhóm 3d có đúng 6 cái ghế th
    so_nguoi = db.query(ThanhVienNhom).filter_by(ma_phong=ma_phong).count()
    if so_nguoi >= 6:
        raise HTTPException(409, "Phòng nhóm đã đủ 6 thành viên.")

    kiem_tra_ghe_nhom(db, ma_phong, payload.so_ghe)
    tv = ThanhVienNhom(
        ma_phong=ma_phong,
        ma_nguoi_dung=payload.ma_nguoi_dung,
        so_ghe=payload.so_ghe,
    )
    db.add(tv)
    commit_changes(db)
    db.refresh(tv)
    return tv


@router.patch("/{ma_phong}/doi-ghe", response_model=ThanhVienNhomResponse)
def doi_ghe_nhom(ma_phong: str, payload: DoiGheNhomInput, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC" or phong.trang_thai == "DONG":
        raise HTTPException(409, "Phòng nhóm hoặc buổi học đã đóng.")

    tv = db.get(ThanhVienNhom, (ma_phong, user.ma_nguoi_dung))
    if tv is None:
        raise HTTPException(404, "Bạn chưa có mặt trong phòng nhóm này.")

    kiem_tra_ghe_nhom(db, ma_phong, payload.so_ghe, bo_qua_ma_nd=user.ma_nguoi_dung)
    tv.so_ghe = payload.so_ghe
    commit_changes(db)
    db.refresh(tv)
    return tv


@router.delete("/{ma_phong}/thanh-vien/{ma_nguoi_dung}")
def roi_hoac_xoa_thanh_vien(ma_phong: str, ma_nguoi_dung: str, db: DbSession, user: CurrentUser):
    phong = lay_phong(db, ma_phong)
    buoi = lay_buoi(db, phong.ma_buoi)
    kiem_tra_thanh_vien_lop(db, buoi.ma_lop, user)
    if buoi.trang_thai == "KET_THUC" or phong.trang_thai == "DONG":
        raise HTTPException(409, "Phòng nhóm hoặc buổi học đã đóng.")

    # gv MỜI sv nào ra cũng đc, còn sv chỉ đc tự out
    if user.vai_tro != "GIAO_VIEN" and user.ma_nguoi_dung != ma_nguoi_dung:
        raise HTTPException(403, "Bạn không có quyền xóa thành viên này khỏi phòng nhóm.")

    tv = db.get(ThanhVienNhom, (ma_phong, ma_nguoi_dung))
    if tv is None:
        raise HTTPException(404, "Thành viên không có trong phòng nhóm này.")

    # lỡ th out đang là nhóm trưởng thì gỡ luôn ma_nhom_truong
    if phong.ma_nhom_truong == ma_nguoi_dung:
        phong.ma_nhom_truong = None

    db.delete(tv)
    commit_changes(db)
    return {"message": "Đã rời khỏi phòng nhóm."}
