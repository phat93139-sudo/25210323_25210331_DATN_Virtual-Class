# UIT Virtual Classroom

Đồ án tốt nghiệp: lớp học ảo 3D cho sinh viên và giảng viên UIT. Phần nền là hệ thống giáo vụ viết bằng FastAPI + SQLite (tài khoản, lớp học phần, lịch, đăng ký, điểm). Phía trên là giao diện lớp học ảo dựng theo thiết kế Figma.

- Repo: https://github.com/phat93139-sudo/25210323_25210331_DATN_Virtual-Class
- Figma: https://www.figma.com/design/VMk65XhQFiwALyG4qmNJWh/Untitled?node-id=0-1

## Những gì đã làm tới giờ

### Giao diện lớp học ảo (26/11)

Cập nhật `frontend/virtual-classroom/` theo FIGMA, chưa nối luồng backend

### Asset 3D (29/11)

Đã đưa toàn bộ asset 3D vào `assets/3d/`, phong cách pixel art, định dạng `.glb`:

- `classroom/main_classroom.glb`: lớp học chính, 30 chỗ ngồi
- `breakout-room/breakout_room.glb`: phòng học nhóm, 6 chỗ, đổi được màu theo nhóm
- `characters/`: sinh viên nam, sinh viên nữ, giảng viên, lớp trưởng, trợ lý AI. Mỗi nhân vật có sẵn 26 animation (ngồi, giơ tay, nói, giảng bài…)
- `characters/hairstyles/`: 14 kiểu tóc rời, đổi được màu
- `blender-source/`: file Blender gốc, chỉ dùng khi cần sửa mô hình

Cách nạp vào Three.js (lọc texture, camera, gắn tóc, vẽ lên bảng) ghi trong `assets/3d/README.md`, còn thông tin từng file nằm trong `assets/3d/manifest.json`.

### Update database

Database được bổ sung cho lớp học ảo, từ 9 lên 15 bảng (xem mục bên dưới).

## Database

Schema nằm trong `core/virtual_classroom.sql`. Có 9 bảng giáo vụ giữ từ đồ án python:

`NGUOI_DUNG`, `SINH_VIEN`, `GIAO_VIEN`, `MON_HOC`, `HOC_KY`, `LOP_HOC_PHAN`, `LICH_HOC`, `DANG_KY`, `DIEM`

Trong đó `LOP_HOC_PHAN` thêm cột `ma_lop_truong` để biết sinh viên nào là lớp trưởng của lớp.

Thêm 6 bảng cho lớp học ảo:
| `BUOI_HOC_TRUC_TUYEN` | lưu từng buổi học ảo của một lớp: host, đang chờ / đang học / đã kết thúc |
| `THAM_GIA_BUOI` | ai vào buổi, ngồi ghế số mấy, check in/out |
| `AVATAR` | nhân vật 3D của mỗi người: mẫu nhân vật, kiểu tóc, màu tóc,... |
| `PHONG_NHOM` | các phòng nhóm trong một buổi, màu nhóm, nhóm trưởng, thời lượng |
| `THANH_VIEN_NHOM` | ai ở phòng nhóm nào, ghế số mấy |
| `TIN_NHAN` | tin nhắn chat cả lớp và chat nhóm |

Các bảng mới chỉ có ràng buộc CHECK, khóa ngoại và UNIQUE, chưa thêm trigger. Một số ràng buộc chính:

- Mỗi lớp chỉ có một buổi chưa kết thúc
- Trong một buổi, mỗi ghế chỉ có một người ngồi
- Trong một buổi, mỗi người chỉ có một lượt tham gia đang mở

Những thứ đổi liên tục như giơ tay, bật micro, animation hay góc camera sẽ do server realtime giữ (đang phát triển).

## Chạy thử

Python 3.10

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m core.setup_db --demo
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Sau đó mở http://127.0.0.1:8000/frontend/login.html. Tài liệu API ở http://127.0.0.1:8000/docs.

Tài khoản demo, mật khẩu chung là `DemoOnly2026!`:

- giảng viên: `gv01`, `gv02`
- sinh viên: `sv01`, `sv02`, `sv03`

```powershell
python -m http.server 8123 --bind 127.0.0.1 --directory frontend
```
rồi mở http://127.0.0.1:8123/login.html.

(Phần này đang tái sử dụng từ đồ án Python, hiện demo chưa cần tài khoản)

## Kiểm thử
Đang lọc test từ đồ án môn Python và xây dựng thêm 1 vài test mới, chưa có test cho các bảng mới. Chạy thử:
```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -p "test_*.py" -v
```

## Danh mục cviec

- Hoàn tất phần giao diện cho trang e-learning, trang quản lý lớp học ảo, trang quản lý phòng nhóm | Phát - Đã hoàn thành)
- Lập các bảng DB, bao gồm 15 bảng | Phát - Đã hoàn thành
- Phát triển phần asset 3D, animation bằng Blender, hệ nhân vật Pixel | Tâm - Đã hoàn thành
- Viết API cho buổi học, tham gia, avatar, phòng nhóm và chat | Phát - 4.12 đến 7.12
- Phát triển thêm trigger cho các quy tắc nghiệp vụ của bảng mới (mỗi trigger cần ghi rõ lý do và có test đi kèm) | Tâm - 4.12 đến 7.12
- Chuyển phiên đăng nhập khỏi bộ nhớ (hiện restart server là mất phiên) | Phát - 7.12 đến 12.12
- Gắn asset 3D vào giao diện bằng Three.js | Tâm - 7.12 đến 12.12
- Thêm kênh realtime (WebSocket) cho chỗ ngồi, animation và chat | Phát - 13.12 đến 19.12
