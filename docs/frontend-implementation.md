## BUILD

Tại thư mục gốc:

```powershell
python -m http.server 8123 --bind 127.0.0.1 --directory frontend
```

Mở <http://127.0.0.1:8123/login.html>. Nhập email/MSSV và mật khẩu bất kỳ từ 8 ký tự để tiếp tục demo. Chọn vai trò để vào không gian sinh viên/giảng viên. Nút **DEMO** ở góc dưới chứa 40 trạng thái, chuyển vai trò và đặt lại dữ liệu.

Khi dùng FastAPI, các trang cũng được phục vụ dưới `/frontend/` và `/demo/frontend/`. Giao diện mới vẫn dùng fixture local, không gửi thông tin đăng nhập tới API. Bản Giáo Vụ cũ có tại `/frontend/academic/login.html`; bản này cần backend và dùng API/phiên cũ. Redirect sau đăng nhập đã được điều chỉnh để ở lại vùng `academic`.

## CẤU TRÚC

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

## FEATURES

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
### TESTING

Chỉ phần kiểm thử này cần Node.js/Playwright.

```powershell
npm install --no-save --package-lock=false playwright@1.64.0
npx playwright install chromium
# Giữ server preview cổng 8123 chạy ở terminal khác:
node scripts/verify-frontend.cjs
```
