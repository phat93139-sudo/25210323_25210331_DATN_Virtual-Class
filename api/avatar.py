from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException
from api.dependencies import CurrentUser, DbSession, commit_changes
from models.avatar import Avatar
from schemas.avatar import AvatarInput, AvatarResponse

router = APIRouter(prefix="/avatar", tags=["Avatar"])

@router.get("/me", response_model=AvatarResponse)
def get_my_avatar(db: DbSession, user: CurrentUser):
    avatar = db.get(Avatar, user.ma_nguoi_dung)
    if avatar is None:
        raise HTTPException(404, "Bạn chưa tạo avatar.")
    return avatar

@router.put("/me", response_model=AvatarResponse)
def save_my_avatar(payload: AvatarInput, db: DbSession, user: CurrentUser):
    avatar = db.get(Avatar, user.ma_nguoi_dung)
    if avatar is None:
       avatar = Avatar(ma_nguoi_dung=user.ma_nguoi_dung)
       db.add(avatar)
    for field, value in payload.model_dump().items():
        setattr(avatar, field, value)
    avatar.cap_nhat_luc = datetime.now(timezone(timedelta(hours=7))).strftime("%Y-%m-%d %H:%M:%S")
    commit_changes(db)
    db.refresh(avatar)
    return avatar