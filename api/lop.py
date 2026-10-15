from fastapi import APIRouter, HTTPException, Response

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from models.giangvien import GiangVien
from models.lop import LopHocPhan
from schemas.academic import LopCreate, LopResponse, LopUpdate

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