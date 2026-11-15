# Bàn giao frontend UIT Virtual Classroom

## Phạm vi

Triển khai giao diện và tương tác demo theo 40 frame A–G. Không nối backend nghiệp vụ, không sửa schema hoặc endpoint trong đợt frontend. Những thay đổi đổi tên schema/database đã có từ bước trước.

Nguồn đối chiếu: file Figma `VMk65XhQFiwALyG4qmNJWh` và 40 màn hình PDF trong `Untitled.zip`. Đã lấy context trực tiếp cho 12 frame: đăng nhập, đăng ký, quên mật khẩu, vai trò, tổng quan sinh viên, chuẩn bị, hồ sơ, FPP, người học, chat, quiz và quản lý lớp. Công cụ Figma báo hết hạn mức Starter; các màn còn lại đối chiếu với PDF đã cung cấp. Chưa thể xác nhận mọi chi tiết pixel hoặc liên kết prototype hiện hành trên Figma.

## Chạy không cần backend

Tại thư mục gốc:

```powershell
python -m http.server 8123 --bind 127.0.0.1 --directory frontend
```

Mở <http://127.0.0.1:8123/login.html>. Nhập email/MSSV và mật khẩu bất kỳ từ 8 ký tự để tiếp tục demo. Chọn vai trò để vào không gian sinh viên/giảng viên. Nút **DEMO** ở góc dưới chứa 40 trạng thái, chuyển vai trò và đặt lại dữ liệu.

Khi dùng FastAPI, các trang cũng được phục vụ dưới `/frontend/` và `/demo/frontend/`. Giao diện mới vẫn dùng fixture local, không gửi thông tin đăng nhập tới API. Bản Giáo Vụ cũ có tại `/frontend/academic/login.html`; bản này cần backend và dùng API/phiên cũ. Redirect sau đăng nhập đã được điều chỉnh để ở lại vùng `academic`.

## Tổ chức mã

- `frontend/login.html`, `student.html`, `teacher.html`: các điểm vào của demo mới.
- `frontend/virtual-classroom/index.html`: điểm vào độc lập khác của cùng ứng dụng.
- `data.js`: 40 frame, danh sách lớp và dữ liệu mẫu.
- `screens.js`, `ui.js`: dựng màn hình và thành phần HTML có tương tác.
- `app.js`: điều hướng hash, trạng thái demo, sự kiện và lưu phiên trình duyệt.
- `styles.css`: token, bố cục, giao diện sáng/tối và responsive.
- `group-import.js`: đọc CSV/XLSX, đối chiếu MSSV/email, kiểm tra trùng/thiếu/ngoài lớp.
- `whiteboard.js`: Canvas, bút, tẩy, hình, chữ/ghi chú, hoàn tác và xuất PNG.
- `assets/`: ảnh gốc UIT, lớp, avatar và icon tải từ Figma; ba ảnh cảnh gốc lấy từ PDF. Font Be Vietnam Pro có giấy phép OFL đi kèm.
- `vendor/`: SheetJS 0.20.3 và giấy phép, chạy local để đọc Excel.
- `frontend/academic/`: giao diện Giáo Vụ được giữ lại trước khi cập nhật.
- `scripts/verify-frontend.cjs`: kiểm thử trình duyệt có thể chạy lại.

## Tính năng và giới hạn

| Nhóm | Đã làm trong frontend | Chưa có tích hợp thật |
|---|---|---|
| Xác thực | Form có kiểm tra đầu vào, chọn vai trò demo, đăng ký/quên mật khẩu mẫu | Xác thực, Microsoft SSO, tạo tài khoản và gửi email |
| Dashboard | Danh sách/lịch/tổng quan và đường vào lớp theo vai trò | Dữ liệu thật từ API |
| Avatar/camera | Lưu lựa chọn, đổi ảnh góc nhìn, zoom/pan, Board Focus và Esc | Thay trang phục trực tiếp trên mô hình, GLB/Three.js tương tác |
| Lớp | Panel chat/người học/tài liệu, giơ tay, quiz, ghi chú, điều khiển mẫu | Đồng bộ nhiều người, thoại, ghi hình và quyền máy chủ |
| Chia nhóm | Ngẫu nhiên/thủ công/cân bằng, CSV/XLSX, preview, kéo thả hoặc select, tạo phòng mẫu | Lưu và duyệt danh sách bằng backend, đưa người dùng thật vào phòng |
| Cộng tác | Chat local, nhiệm vụ, metadata tệp, nộp mẫu theo vai trò, vẽ/xuất PNG | Upload, lưu bài nộp và bảng trắng nhiều người |
| Chia sẻ màn hình | Nút xin quyền trình duyệt và xem trước video trên cùng thiết bị nếu được cấp quyền | Phát media tới người học hoặc thiết bị khác |
| Trạng thái | Loading, mất/kết nối lại, thiếu quyền, gọi về có đếm ngược/hủy, 2D, hết phiên | Snapshot realtime và khôi phục phiên từ server |

Các trạng thái mẫu đều có nhãn **DEMO**. Ảnh đã có dùng đúng tài nguyên gốc; vị trí thiếu hình/GLB để trống theo yêu cầu, không sinh ảnh thay thế. Cảnh nền hiện là bitmap, không phải cảnh 3D tương tác. Màu áo/kiểu tóc được lưu như lựa chọn demo, chưa thay hình trên avatar. Các thống kê, số người và trạng thái thoại là dữ liệu mẫu.

Dữ liệu demo lưu trong `sessionStorage`, độc lập với token của app Giáo Vụ. Đóng tab/xóa dữ liệu phiên hoặc chọn Đặt lại kịch bản để bắt đầu lại. Tệp nộp chỉ được hiển thị bằng metadata trong demo; chưa gửi file lên server.

## Kết quả kiểm tra ngày 15/11/2026

- Chromium/Playwright: 40/40 frame render, ảnh không bị lỗi và không tràn ngang ở 1440×900.
- 40/40 frame không tràn ngang ở cửa sổ 1100×800.
- Đã xem ảnh render của toàn bộ 40 trạng thái và đối chiếu các nhóm màn với nguồn thiết kế được cung cấp.
- Đạt luồng sinh viên: đăng nhập mẫu → chọn vai trò → chuẩn bị → vào lớp; giơ/hạ tay, chat, đổi FPP, mở bảng và Esc khôi phục góc nhìn.
- Đạt nhập CSV lỗi/trùng/ngoài lớp, CSV hợp lệ và XLSX hợp lệ; preview, chuyển thành viên, tạo/vào nhóm, yêu cầu hỗ trợ, hủy gọi về và xác nhận đếm ngược về lớp.
- Đạt cập nhật nhiệm vụ, hai trạng thái quyền nộp bài, nộp mẫu, vẽ bảng trắng và tải PNG.
- Đạt trả lời quiz, chuyển sang chế độ 2D và gửi thông báo mẫu.
- Không có lỗi JavaScript, asset 404 hoặc request tới API nghiệp vụ trong các kiểm tra trên.
- Kiểm tra 9 đường dẫn static của FastAPI, gồm app chính, `/demo` và trang Giáo Vụ cũ: HTTP 200. Không gọi API xác thực/nghiệp vụ và không khởi tạo DB trong kiểm tra này.
- Bộ 129 test SQL/API không chạy lại trong đợt frontend; kết quả 128/129 và lỗi ngày cố định ở README là kết quả từ bước đổi tên trước đó.

### Chạy lại kiểm thử trình duyệt (tùy chọn)

Chỉ phần kiểm thử này cần Node.js/Playwright. Frontend chạy bình thường bằng Python mà không cần Node.js.

```powershell
npm install --no-save --package-lock=false playwright@1.64.0
npx playwright install chromium
# Giữ server preview cổng 8123 chạy ở terminal khác:
node scripts/verify-frontend.cjs
```

Có thể đặt `FRONTEND_URL` trỏ tới URL login trên FastAPI. `FRONTEND_ARTIFACTS` đổi nơi lưu ảnh/report; mặc định là `.frontend-artifacts/` đã gitignore. `PLAYWRIGHT_MODULE` cho phép chỉ định đường dẫn một bản Playwright đã cài. Kết quả kiểm thử nằm tại `results.json` trong thư mục artifact.

## Minh chứng giao diện

[Đăng nhập](screenshots/virtual-classroom/login.png) · [Sinh viên](screenshots/virtual-classroom/student.png) · [Lớp học](screenshots/virtual-classroom/classroom.png) · [Phân nhóm](screenshots/virtual-classroom/groups-preview.png).

## Bảng đối chiếu 40 frame

Các route dưới đây thêm sau `login.html`; dùng chung cả đường dẫn frontend chính và demo. Nguồn dữ liệu của tất cả màn mới là demo local.

| Nhóm | Frame ID | Màn/trạng thái | Route | Nguồn | Kiểm tra |
|---|---|---|---|---|---|
| A | `1:101` | Đăng nhập | `#/login` | Demo local | Render + asset + responsive đạt |
| A | `1:167` | Tạo tài khoản | `#/register` | Demo local | Render + asset + responsive đạt |
| A | `1:239` | Đặt lại mật khẩu | `#/forgot` | Demo local | Render + asset + responsive đạt |
| A | `1:288` | Chọn vai trò | `#/roles` | Demo local | Render + asset + responsive đạt |
| B | `1:339` | Tổng quan sinh viên | `#/student` | Demo local | Render + asset + responsive đạt |
| B | `1:605` | Chuẩn bị vào lớp | `#/prepare` | Demo local | Render + asset + responsive đạt |
| B | `1:658` | Hồ sơ & Avatar | `#/profile` | Demo local | Render + asset + responsive đạt |
| C | `1:827` | Lớp 2.5D | `#/classroom` | Demo local | Render + asset + responsive đạt |
| C | `1:998` | Góc nhìn thứ nhất | `#/fpp` | Demo local | Render + asset + responsive đạt |
| C | `1:1095` | Board Focus | `#/board` | Demo local | Render + asset + responsive đạt |
| C | `1:1206` | Người học & giơ tay | `#/participants` | Demo local | Render + asset + responsive đạt |
| C | `1:1474` | Chat lớp & tin ghim | `#/chat` | Demo local | Render + asset + responsive đạt |
| C | `1:1653` | Quiz trong lớp | `#/quiz` | Demo local | Render + asset + responsive đạt |
| D | `1:1798` | Tổng quan giảng viên | `#/teacher` | Demo local | Render + asset + responsive đạt |
| D | `1:1989` | Quản lý lớp | `#/classes` | Demo local | Render + asset + responsive đạt |
| D | `1:2196` | Đang trình chiếu | `#/presenting` | Demo local | Render + asset + responsive đạt |
| D | `1:2389` | Theo dõi lớp | `#/monitor` | Demo local | Render + asset + responsive đạt |
| D | `1:2703` | Danh sách & điểm danh | `#/attendance` | Demo local | Render + asset + responsive đạt |
| D | `1:3169` | Tạo quiz nhanh | `#/quiz-editor` | Demo local | Render + asset + responsive đạt |
| D | `1:3383` | Thông báo | `#/announcements` | Demo local | Render + asset + responsive đạt |
| D | `1:3546` | Điều khiển lớp | `#/controls` | Demo local | Render + asset + responsive đạt |
| E | `1:3719` | Thiết lập nhóm | `#/groups-setup` | Demo local | Render + asset + responsive đạt |
| E | `1:3925` | Xem trước phân nhóm | `#/groups-preview` | Demo local | Render + asset + responsive đạt |
| E | `1:4227` | Phân nhóm thủ công | `#/groups-manual` | Demo local | Render + asset + responsive đạt |
| E | `1:4528` | Đã tạo phòng | `#/groups-open` | Demo local | Render + asset + responsive đạt |
| E | `1:4860` | Phòng nhóm | `#/group-room` | Demo local | Render + asset + responsive đạt |
| E | `1:5030` | Trình bày trong nhóm | `#/group-presenting` | Demo local | Render + asset + responsive đạt |
| E | `1:5198` | Theo dõi phòng nhóm | `#/groups-monitor` | Demo local | Render + asset + responsive đạt |
| F | `1:5584` | Bảng trắng | `#/whiteboard` | Demo local | Render + asset + responsive đạt |
| F | `1:5662` | Chat nhóm | `#/group-chat` | Demo local | Render + asset + responsive đạt |
| F | `1:5810` | Nhiệm vụ nhóm | `#/tasks` | Demo local | Render + asset + responsive đạt |
| F | `1:5981` | Nộp kết quả | `#/submission` | Demo local | Render + asset + responsive đạt |
| G | `1:6158` | Đang tải | `#/loading` | Demo local | Render + asset + responsive đạt |
| G | `1:6208` | Chưa có buổi | `#/empty` | Demo local | Render + asset + responsive đạt |
| G | `1:6307` | Mất kết nối | `#/disconnected` | Demo local | Render + asset + responsive đạt |
| G | `1:6324` | Kết nối lại | `#/reconnecting` | Demo local | Render + asset + responsive đạt |
| G | `1:6336` | Thiếu quyền | `#/forbidden` | Demo local | Render + asset + responsive đạt |
| G | `1:6353` | Xác nhận gọi về | `#/recall` | Demo local | Render + asset + responsive đạt |
| G | `1:6463` | Lỗi WebGL / 2D | `#/webgl-error` | Demo local | Render + asset + responsive đạt |
| G | `1:6482` | Kết thúc buổi | `#/ended` | Demo local | Render + asset + responsive đạt |
