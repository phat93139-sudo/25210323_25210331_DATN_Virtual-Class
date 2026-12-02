# UIT Virtual Classroom

- Repository: [phat93139-sudo/25210323_25210331_DATN_Virtual-Class](https://github.com/phat93139-sudo/25210323_25210331_DATN_Virtual-Class)
- Thiết kế: [UIT Virtual Classroom trên Figma](https://www.figma.com/design/VMk65XhQFiwALyG4qmNJWh/Untitled?node-id=0-1)

## Tài liệu dự án

| Tài liệu | Nội dung |
|---|---|
| [Hướng dẫn triển khai frontend](docs/Virtual_Classroom_Frontend_Implementation.md) | Đối chiếu 40 frame, điểm nối API, tương tác và giới hạn tích hợp |
| [Nền Quản Lý Giáo Vụ](docs/academic-foundation.md) | Hướng dẫn cài đặt chi tiết, API, phân quyền, database và migration kế thừa |
| [Danh sách 129 test](TESTS.md) | Danh sách test SQL, API và migration cùng vị trí mã nguồn |

## Phần đã có và phần phát triển tiếp

| Phân hệ | Hiện trạng |
|---|---|
| Tài khoản | API đăng nhập/đăng xuất, đổi mật khẩu, khóa tài khoản, Bearer token và phân quyền |
| Dữ liệu đào tạo | Sinh viên, giảng viên, môn học, học kỳ, lớp học phần, lịch học, đăng ký và điểm |
| Giao diện Giáo Vụ | Bản cũ được giữ tại `frontend/academic/`; sử dụng API hiện có khi chạy qua FastAPI |
| Môi trường demo | App riêng dưới `/demo`, database và phiên đăng nhập tách khỏi app chính |
| Virtual Classroom | Đã dựng 43 frame Figma (node 12:xx, bản bàn giao 26/11/2026) và góp ý C01–C03; tương tác demo local, chưa nối backend |
| Phiên realtime, chat, thoại và chia sẻ màn hình | Chưa có backend tích hợp trong nền hiện tại |

Microsoft SSO, gửi email, LiveKit/WebRTC, ghi hình, webcam và AI thuộc các đợt tích hợp sau. Chưa chuyển SQLite sang PostgreSQL trong đợt frontend.

## Stack và cấu trúc thư mục

- Backend: Python, FastAPI, Pydantic, SQLAlchemy.
- Database: SQLite; schema nghiệp vụ gồm 9 bảng và 44 trigger.
- Frontend hiện tại: HTML/CSS/JavaScript, được FastAPI phục vụ trực tiếp.
- Kiểm thử: `unittest`, SQLite tạm và FastAPI TestClient.
- Cảnh 3D dự kiến dùng Three.js và GLB khi có asset phù hợp. Realtime/media được tích hợp riêng khi có hợp đồng backend.

```text
Quan_Ly_Giao_Vu/            # Workspace hiện tại; repo: 25210323_25210331_DATN_Virtual-Class
├── app/                    # Điểm chạy FastAPI và CLI kế thừa
├── api/                    # Endpoint Giáo Vụ và xác thực
├── core/                   # Cấu hình, database, bảo mật và công cụ setup
├── models/                 # Model SQLAlchemy
├── schemas/                # Schema Pydantic
├── frontend/               # HTML/CSS/JS hiện có
├── services/               # Mã nghiệp vụ kế thừa
├── src/services/           # CLI dùng dữ liệu mô phỏng
├── tests/                  # Kiểm thử SQL, API và migration
├── docs/                   # Kickoff, chỉ dẫn frontend và tài liệu nền
├── requirements.txt
├── README.md
└── TESTS.md
```

Frontend lớp ảo nằm trong `frontend/virtual-classroom/`, tách CSS, dữ liệu mẫu, màn hình và điều khiển. Các trang `login.html`, `student.html`, `teacher.html` mở ứng dụng demo mới. Bản Giáo Vụ trước khi thay đổi nằm trong `frontend/academic/`. Tên các thư mục module giữ nguyên. File schema và database đã được chuẩn hóa tên; các tham chiếu được cập nhật cùng thay đổi này.

## Xem frontend độc lập (chưa cần backend)

Tại thư mục gốc dự án, chạy:

```powershell
python -m http.server 8123 --bind 127.0.0.1 --directory frontend
```

Mở <http://127.0.0.1:8123/login.html>. Nhập MSSV/email và mật khẩu ít nhất 8 ký tự để xem thử, rồi chọn vai trò. Nhãn **DEMO** ở góc dưới mở danh sách đủ 43 frame Figma (kèm node ID) và nút đặt lại kịch bản. Không cần tạo database cho cách chạy này.

Dữ liệu dùng `sessionStorage` riêng cho demo, không đọc token hay gọi API nghiệp vụ. Chia sẻ màn hình, nếu được cấp quyền, chỉ là xem trước trên thiết bị hiện tại. Chưa truyền tới người học khác. Cảnh đang dùng ảnh gốc được cung cấp; chưa có GLB tương tác. Vị trí thiếu ảnh/asset để trống theo yêu cầu.

[Đối chiếu 40 frame, kết quả kiểm tra và các giới hạn](docs/frontend-implementation.md).

## Cài đặt và chạy local (kèm nền Giáo Vụ)

Yêu cầu Python **3.10 trở lên**, Git và trình duyệt. Môi trường đã kiểm tra trước đây dùng Python 3.12.6. Frontend hiện tại không cần Node.js hoặc lệnh build. Trên Windows, dùng ổ NTFS cục bộ vì công cụ khởi tạo database cần hỗ trợ hard link.

### Windows PowerShell

```powershell
git clone https://github.com/phat93139-sudo/25210323_25210331_DATN_Virtual-Class.git
cd 25210323_25210331_DATN_Virtual-Class
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Với workspace hiện tại, bắt đầu tại `C:\Dev\Quan_Ly_Giao_Vu`; không cần clone lại. Khi clone mới từ GitHub, tên thư mục mặc định là `25210323_25210331_DATN_Virtual-Class`. Chạy từng lệnh và chỉ tiếp tục khi lệnh trước thành công.

**Lần cài đầu, khi chưa có database chính:**

```powershell
.\.venv\Scripts\python.exe -m core.setup_db --demo
```

Lệnh tạo dữ liệu mẫu và từ chối ghi đè database có sẵn. Nếu đã có database cần giữ, sử dụng lại file đó và bỏ qua bước khởi tạo.

**Kiểm tra và khởi chạy:**

```powershell
.\.venv\Scripts\python.exe -m core.test_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Giao diện: <http://127.0.0.1:8000/frontend/login.html>
- Giao diện demo: <http://127.0.0.1:8000/demo/frontend/login.html>
- API: <http://127.0.0.1:8000/docs>

Giữ server chạy khi sử dụng, nhấn `Ctrl+C` để dừng. Mở giao diện qua FastAPI thay vì mở trực tiếp file HTML hoặc Live Server. Lần chạy sau chỉ cần lệnh `uvicorn`.

### macOS / Linux

```bash
git clone https://github.com/phat93139-sudo/25210323_25210331_DATN_Virtual-Class.git
cd 25210323_25210331_DATN_Virtual-Class
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
# Chỉ chạy khi chưa có database chính:
.venv/bin/python -m core.setup_db --demo
.venv/bin/python -m core.test_db
.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Tài khoản và database

| Vai trò | Tài khoản demo | Mật khẩu |
|---|---|---|
| Giáo vụ | `admin` | `DemoOnly2026!` |
| Giảng viên | `gv01`, `gv02` | `DemoOnly2026!` |
| Sinh viên | `sv01`, `sv02`, `sv03` | `DemoOnly2026!` |

Trong giao diện Giáo Vụ cũ (`frontend/academic/`), nút và thông tin đăng nhập demo mở khu vực `/demo`. Giao diện Virtual Classroom mới chỉ dùng dữ liệu local, chưa xác thực qua API; mật khẩu nhập bất kỳ có ít nhất 8 ký tự để tiếp tục xem thử. Tài khoản demo dùng chung không được đổi mật khẩu hoặc khóa. Tài khoản từ database đã migrate dùng thông tin đăng nhập cũ.

- Database chính mặc định: `core/virtual_classroom.db`.
- Database demo: `core/virtual_classroom_demo.db`, tự tạo khi app khởi động lần đầu.
- Database cũ dùng làm nguồn migration: `core/legacy_academic.db`.
- `legacy_root.db` ở thư mục gốc là dữ liệu kế thừa, không phải DB của app web hiện tại.
- Có thể đặt `QLGV_DB_PATH` trước khi chạy để dùng database chính ở vị trí khác.

Tên database đã theo dự án mới; biến cấu hình `QLGV_DB_PATH` tiếp tục được hỗ trợ để giữ tương thích. Không chạy lại setup vào DB đang sử dụng; hướng dẫn sao chép dữ liệu, migrate và khởi tạo rỗng nằm trong [tài liệu nền](docs/academic-foundation.md).

Phiên đăng nhập hiện nằm trong bộ nhớ một worker và mất khi restart/reload. Khi phát triển lớp ảo, phải giữ đúng phạm vi phiên giữa app chính và `/demo`.

## Workflow và mốc phát triển frontend

1. **Cửa vào:** giảng viên mở buổi từ lớp phụ trách; sinh viên chọn lớp, qua màn chuẩn bị avatar/micro/góc nhìn rồi vào lớp. Có trạng thái chưa mở buổi và sai quyền.
2. **Lớp chính:** 2.5D, FPP, Board Focus, Group View, Theo giảng viên; panel Chat/Người học/Tài liệu; giơ/hạ tay và các điều khiển theo vai trò.
3. **Nhóm và cộng tác:** Ngẫu nhiên/Thủ công/Cân bằng/Excel → xem trước → tạo phòng → vào nhóm → công cụ cộng tác → xác nhận gọi về.
4. **Hồi quy:** đăng nhập, lớp, roster, đăng ký, lịch và điểm tiếp tục hoạt động; đối chiếu frame ở 1440 × 900 và desktop hẹp hơn.

Yêu cầu xuyên suốt:

- Board Focus dùng cùng nội dung chia sẻ màn hình/tab/cửa sổ đang hiện trên bảng; mở lớn để đọc và nhấn `Esc` trở lại góc nhìn trước.
- Excel phải đối chiếu MSSV hoặc email đã liên kết, báo mã lạ/trùng/người chưa xếp; roster dùng đăng ký trạng thái `DANG_KY`.
- Mỗi buổi có ID phiên riêng, khác `ma_lop_hoc_phan`. Nhóm trưởng/lớp trưởng là quyền theo nhóm/lớp, không được tự cấp bằng lựa chọn UI.
- Khi nối media thật, mỗi người chỉ dùng một phòng thoại tại một thời điểm. Xem bảng hoặc mở chat không tự đổi phòng thoại.
- Nhãn Demo, trạng thái lỗi, mất kết nối, kết nối lại, WebGL/2D và hết phiên phải phản ánh nguồn dữ liệu đang dùng.

## Kiểm thử

Tại thư mục gốc:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -p "test_*.py" -v
.\.venv\Scripts\python.exe -m core.test_db
```

Bộ test hiện có gồm **129 test**: **66 SQL, 61 API và 2 migration**. Test SQL/API dùng database tạm; test migration đọc nguồn cũ và kiểm tra nguồn không đổi. `core.test_db` là kiểm tra riêng cho database app đã khởi tạo.

Kết quả phải ghi theo từng lần chạy. Lần kiểm tra trước trong phiên làm việc đạt 129/129; kickoff v0.2 ghi một lần khác đạt 128/129 do `test_same_date_without_actual_matching_weekday` dùng ngày cố định trong khi học kỳ mẫu phụ thuộc ngày chạy. Nếu gặp lại, đối chiếu riêng với lỗi mới. Lần chạy ngày 15/11/2026 sau cập nhật tên file đạt **128/129**, với 1 lỗi ở đúng ca lịch trên. Chạy riêng ca này trên bản trước đổi tên cũng tái hiện cùng lỗi. Kiểm tra `core.test_db` đạt; dữ liệu giữ nguyên sau đổi tên.

Khi triển khai frontend, bàn giao bảng frame ID → route/trạng thái → nguồn thật/demo → thao tác đã thử; kèm kết quả hồi quy, ảnh so sánh và danh sách API/asset còn thiếu.
