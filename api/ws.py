## Luồng xử lý WebSocket đang được chia như sau: 
# Kiểm tra token hợp lệ
# Kiểm tra những thành viên đang có trong phòng => xử lý thời gian thực cho những luồng nhẹ
# Gói video/ âm thanh sẽ được nén bằng chuẩn OPUS (âm thanh) và VP8/H.264 (video) và bọc bằng RTP/SRTP sau đó gửi bằng giao thức UDP
# Xử lý bắt tay giữa các peers bằng cách gửi các gói JSON thông qua giao thức TCP ở tầng vận chuyển: offer -> answer -> ice (gói JSON gửi IP + Port)

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from api.dependencies import DbSession, user_from_token
from models.buoihoc import BuoiHocTrucTuyen
from models.lop import Lop, ThanhVienLop
from models.giangvien import GiangVien
from models.sinhvien import SinhVien

router = APIRouter(tags=["WebSocket"])

class RoomManager:
    def __init__(self):
        self.rooms: dict[str, dict[str, WebSocket]] = {}
        
    async def connect(self, ma_buoi: str, user_id: str, ws: WebSocket):
        await ws.accept()
        self.rooms.setdefault(ma_buoi, {})[user_id] = ws
    
    def disconnect(self, ma_buoi: str, user_id: str, ws: WebSocket):
        room = self.rooms.get(ma_buoi)
        if room and room.get(user_id) is ws:
            room.pop(user_id, None)
            if not room:
                self.rooms.pop(ma_buoi, None)

    async def broadcast(self, ma_buoi: str, payload: dict, exclude: str | None = None):
        for uid, ws in list(self.rooms.get(ma_buoi, {}).items()):
            if uid != exclude:
                try:
                    await ws.send_json(payload)
                except Exception: pass

    async def send_to(self, ma_buoi: str, target_id: str, payload: dict):
        ws = self.rooms.get(ma_buoi, {}).get(target_id)
        if ws:
            try:
                await ws.send_json(payload)
            except Exception: pass
manager = RoomManager()

@router.websocket("/ws/buoi/{ma_buoi}")
async def ws_buoi_hoc(websocket: WebSocket, ma_buoi: str, db: DbSession, token: str =""):
    user = user_from_token(token, db)

    if user is None:
        await websocket.close(code=4001)
        return
    
    buoi = db.get(BuoiHocTrucTuyen, ma_buoi)
    if buoi is None or buoi.trang_thai == "KET_THUC":
        await websocket.close(code=4004)
        return

    lop = db.get(Lop, buoi.ma_lop)
    if user.vai_tro == "GIAO_VIEN":
        gv = db.query(GiangVien).filter_by(ma_nguoi_dung = user.ma_nguoi_dung).first()
        if gv is None or lop is None or lop.ma_giao_vien != gv.ma_giao_vien:
            await websocket.close(code=4003)
            return

    if user.vai_tro == "SINH_VIEN":
        sv = db.query(SinhVien).filter_by(ma_nguoi_dung=user.ma_nguoi_dung).first()
        if sv is None or lop is None or db.get(ThanhVienLop, (buoi.ma_lop, sv.ma_sinh_vien)) is None:
            await websocket.close(code=4003)
            return

    await manager.connect(ma_buoi, user.ma_nguoi_dung, websocket)
    await manager.broadcast(ma_buoi, {"type": "presence", "action": "join", "user_id": user.ma_nguoi_dung})
    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")
            ## Xử lý bắt tay
            if msg_type in ("webrtc_offer", "webrtc_answer", "webrtc_ice") and data.get("to"):
                data["from"] = user.ma_nguoi_dung
                await manager.send_to(ma_buoi, data["to"])
            ## Xử lý broadcast, luồng nhẹ
            if msg_type in ("participants_updated", "hand_raise", "mic_state", "session_ended"):
                if msg_type == "session_ended" and user.vai_tro != "GIAO_VIEN":
                    continue
                data["from"] = user.ma_nguoi_dung
                await manager.broadcast(ma_buoi, data)
    
    except WebSocketDisconnect:
        manager.disconnect(ma_buoi, user.ma_nguoi_dung, websocket)
        await manager.broadcast(ma_buoi, {"type": "presence", "action": "leave", "user_id": user.ma_nguoi_dung})