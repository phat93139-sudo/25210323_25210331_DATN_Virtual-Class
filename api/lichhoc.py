import uuid

from fastapi import APIRouter, HTTPException, Response

from api.dependencies import AdminUser, CurrentUser, DbSession, commit_changes
from models.giangvien import GiangVien
from models.lichhoc import LichHoc
from models.lop import LopHocPhan
from schemas.academic import LichInput, LichResponse

router = APIRouter(prefix="/lich-hoc", tags=["Lịch học"])


def schedule_values(payload: LichInput) -> dict:
    values = payload.model_dump(mode="json")
    values["gio_bat_dau"] = payload.gio_bat_dau.strftime("%H:%M")
    values["gio_ket_thuc"] = payload.gio_ket_thuc.strftime("%H:%M")
    return values


@router.get("/", response_model=list[LichResponse])
def list_schedules(
    db: DbSession, _user: CurrentUser, ma_lop_hoc_phan: str | None = None
):
    query = db.query(LichHoc)
    if _user.vai_tro == "GIAO_VIEN":
        query = (
            query.join(
                LopHocPhan, LopHocPhan.ma_lop_hoc_phan == LichHoc.ma_lop_hoc_phan
            )
            .join(GiangVien, GiangVien.ma_giao_vien == LopHocPhan.ma_giao_vien)
            .filter(GiangVien.ma_nguoi_dung == _user.ma_nguoi_dung)
        )
    if ma_lop_hoc_phan is not None:
        query = query.filter_by(ma_lop_hoc_phan=ma_lop_hoc_phan)
    return query.all()


@router.post("/", response_model=LichResponse, status_code=201)
def create_schedule(payload: LichInput, db: DbSession, _user: AdminUser):
    item = LichHoc(ma_lich_hoc="LH_" + uuid.uuid4().hex, **schedule_values(payload))
    db.add(item)
    commit_changes(db)
    db.refresh(item)
    return item


@router.put("/{ma}", response_model=LichResponse)
def update_schedule(ma: str, payload: LichInput, db: DbSession, _user: AdminUser):
    item = db.get(LichHoc, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy lịch học.")
    for key, value in schedule_values(payload).items():
        setattr(item, key, value)
    commit_changes(db)
    db.refresh(item)
    return item


@router.delete("/{ma}", status_code=204)
def delete_schedule(ma: str, db: DbSession, _user: AdminUser):
    item = db.get(LichHoc, ma)
    if item is None:
        raise HTTPException(404, "Không tìm thấy lịch học.")
    db.delete(item)
    commit_changes(db)
    return Response(status_code=204)
