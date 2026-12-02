> Tài liệu nền Quản Lý Giáo Vụ được giữ lại khi chuyển dự án sang UIT Virtual Classroom. Phạm vi hiện hành xem [README](../README.md). Các kết quả PASS trong tài liệu là kết quả lần kiểm tra trước, không phải lần chạy mới.

# Quản lý giáo vụ

Dự án môn IE221 – Kỹ thuật lập trình Python, quản lý sinh viên, giảng viên,
lớp học phần, lịch học, đăng ký và điểm. Ứng dụng dùng FastAPI, SQLAlchemy,
SQLite và giao diện HTML/CSS/JavaScript.

## Yêu cầu

- Python 3.10 trở lên; phiên bản đã chạy kiểm thử là Python 3.14.6.
- Git để clone repository, hoặc tải mã nguồn bằng **Code → Download ZIP** rồi giải nén.
- Trình duyệt hiện đại như Chrome, Edge hoặc Firefox.
- Kết nối Internet khi cài các thư viện trong `requirements.txt`.
- Thư mục dự án có quyền ghi để tạo database và báo cáo khởi tạo.
  Trên Windows nên đặt dự án trên ổ NTFS cục bộ; bước khởi tạo database dùng
  hard link nên không chạy trực tiếp trên ổ FAT32/exFAT.

SQLite có sẵn trong Python, không cần cài một server database riêng.
Giao diện không cần Node.js, npm hay bước build.

## Cài đặt lần đầu

### Windows (PowerShell)

Nếu tải ZIP, mở PowerShell tại thư mục đã giải nén và bỏ qua hai lệnh Git:

```powershell
git clone https://github.com/phat93139-sudo/25210323_25210331_DATN_Virtual-Class.git
cd 25210323_25210331_DATN_Virtual-Class

python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m core.setup_db --demo
.\.venv\Scripts\python.exe -m core.test_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Hướng dẫn dùng trực tiếp Python trong `.venv`, không cần kích hoạt môi trường
bằng `Activate.ps1`. Chỉ chạy lệnh tiếp theo khi lệnh trước đã hoàn tất thành công.
Lệnh `--demo` tạo database chính với dữ liệu mẫu cho lần cài đầu; nếu cần giữ
dữ liệu đang có, xem phần **Chuyển sang máy khác** bên dưới.

Sau khi terminal hiện `Application startup complete`, mở:

- Website: <http://127.0.0.1:8000/frontend/login.html>
- Tài liệu API: <http://127.0.0.1:8000/docs>

Giữ terminal đang chạy trong lúc sử dụng, nhấn `Ctrl+C` để dừng server.
Không mở trực tiếp file HTML hoặc chạy Live Server; FastAPI phục vụ cả
giao diện và API trên cổng **8000**.

### macOS / Linux

Sau khi tải mã nguồn và mở terminal tại thư mục gốc dự án:

```bash
python3 --version
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m core.setup_db --demo
.venv/bin/python -m core.test_db
.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Nếu hệ điều hành chưa có module `venv` hoặc `pip`, cài chúng bằng trình quản lý
gói của hệ điều hành trước. Các bước dưới đây dùng cú pháp Windows; trên
macOS/Linux thay `.\.venv\Scripts\python.exe` bằng `.venv/bin/python`.

## Chạy lại sau khi cài

Mở terminal tại thư mục gốc dự án và chạy:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Không cần tạo lại `.venv`, cài lại thư viện hay chạy lại setup database sau
mỗi lần mở máy. Khi cập nhật mã nguồn có thay đổi `requirements.txt`, chạy lại
lệnh cài thư viện.

## Chuyển sang máy khác

Có thể clone hoặc chép toàn bộ mã nguồn sang máy khác rồi làm theo phần cài đặt.
Tạo lại `.venv` trên máy đích, không chép môi trường ảo từ máy cũ sang.

- **Chỉ cần chạy thử:** làm theo hướng dẫn `--demo` ở trên.
- **Cần giữ dữ liệu hiện tại:** dừng server trước khi sao chép, mang theo
  `core\virtual_classroom.db` và đặt đúng vị trí trên máy mới. Không chạy lại
  `--demo` hoặc `--migrate` vào file này.
- **Cần giữ cả dữ liệu ở khu vực demo:** chép thêm `core\virtual_classroom_demo.db`.
  Nếu không chép, ứng dụng sẽ tự tạo dữ liệu demo mới khi khởi động.
- Các database v2/demo không được đưa lên Git. Clone repository không mang
  theo những thay đổi dữ liệu đã nhập trên máy cũ.
- Phiên đăng nhập không đi theo database; người dùng cần đăng nhập lại trên
  máy mới.

Mặc định ứng dụng dùng `core\virtual_classroom.db`. File `legacy_root.db`
ở thư mục gốc không phải database của ứng dụng web hiện tại.
Nếu đặt database ở nơi khác, khai báo đường dẫn **trước khi kiểm tra DB hoặc chạy server**:

```powershell
$env:QLGV_DB_PATH = 'C:\duong-dan\virtual_classroom.db'
.\.venv\Scripts\python.exe -m core.test_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Biến môi trường trong ví dụ chỉ có hiệu lực ở terminal hiện tại; cần đặt lại
khi mở terminal mới. Trên macOS/Linux dùng
`export QLGV_DB_PATH='/duong-dan/virtual_classroom.db'`.
Database demo được đặt cùng thư mục với database chính, tên `virtual_classroom_demo.db`.

## Các cách khởi tạo database khác

Không chạy các lệnh này nếu đã có database v2 cần sử dụng.

```powershell
# Chuyển database 8 bảng cũ core\legacy_academic.db sang database v2.
.\.venv\Scripts\python.exe -m core.setup_db --migrate

# Hoặc chỉ tạo cấu trúc bảng, không có dữ liệu hay tài khoản.
.\.venv\Scripts\python.exe -m core.setup_db --empty
```

`--empty` dành cho việc chuẩn bị database, không phải cách cài nhanh để đăng
nhập khu vực chính: dự án chưa có màn hình tạo tài khoản giáo vụ đầu tiên.
Dùng `--demo` để chạy thử, hoặc `--migrate` khi có dữ liệu từ phiên bản cũ.
Database v2 đã có thì sao chép trực tiếp, không migrate lại.

Các chế độ setup đều từ chối ghi đè database đích đã tồn tại.
`--source` chỉ định nguồn khi migrate; `--target` chỉ định nơi tạo database.
Nếu dùng đích khác mặc định, đặt `QLGV_DB_PATH` trỏ đến file đó khi chạy ứng dụng.

## Lỗi thường gặp khi cài đặt

| Hiện tượng | Cách xử lý |
|---|---|
| Không tìm thấy lệnh `python` | Cài Python và thêm vào PATH. Trên Windows có Python Launcher, có thể dùng `py -3 -m venv .venv`. Kiểm tra phiên bản trước khi tạo môi trường. |
| `No module named fastapi`, `uvicorn` hoặc `sqlalchemy` | Chạy lại `.\.venv\Scripts\python.exe -m pip install -r requirements.txt` và dùng đúng Python trong `.venv` để khởi động. |
| `Database chưa khởi tạo` | Chạy setup cho lần cài đầu, hoặc kiểm tra vị trí database đã chép và biến `QLGV_DB_PATH`. Database chính phải có trước khi server chạy, kể cả khi chỉ dùng demo. |
| `Đích đã tồn tại; không ghi đè` | Đã có database ở đích. Nếu dùng tiếp dữ liệu đó, bỏ qua bước setup và chạy `core.test_db`. Không xóa file nếu chưa sao lưu. |
| `Schema database không khớp` | Đang trỏ nhầm DB cũ hoặc DB khác. Dùng database v2; với nguồn 8 bảng cũ, chạy `--migrate` sang một đích mới. |
| Cổng 8000 đang được sử dụng | Kiểm tra terminal đã chạy dự án trước đó. Dùng server đang chạy hoặc dừng nó bằng `Ctrl+C` rồi khởi động lại trên cổng 8000. |
| Tài khoản demo báo sai mật khẩu | Dùng `DemoOnly2026!` hoặc nút tài khoản demo ở trang đăng nhập. Tài khoản từ database cũ vẫn dùng mật khẩu cũ. |
| Khởi tạo DB báo không hỗ trợ hard link | Chuyển dự án và database sang ổ cục bộ hỗ trợ hard link, chẳng hạn NTFS trên Windows, rồi chạy lại setup. |

## Database và migration

Schema nằm ở [core/virtual_classroom.sql](../core/virtual_classroom.sql): 9 bảng, 44 trigger,
PK/FK dạng `TEXT`, `RESTRICT`, trạng thái chuẩn, kiểm tra lịch/sĩ số/thời hạn
và tổng kết điểm 20% bài tập + 30% giữa kỳ + 50% cuối kỳ.

`Base.metadata.create_all()` không tạo đủ trigger và ràng buộc của dự án;
cần khởi tạo bằng công cụ `core.setup_db`. Script SQL
có dữ liệu demo; công cụ setup tách phần này khi migrate hoặc tạo schema rỗng.
Mỗi kết nối SQLAlchemy bật `foreign_keys`, `recursive_triggers` và
`busy_timeout=5000`. Backend kiểm tra schema khi khởi động, không tự tạo DB rỗng.

Khi chạy migration:

1. Chụp snapshot SQLite vào `core\backups\legacy-<timestamp>.db` trước khi đọc.
   DB nguồn được giữ nguyên. Dữ liệu được chuyển đổi và kiểm tra trong file tạm;
   DB đích chỉ được tạo sau khi các bước này thành công.
2. Giữ mã cũ bằng cách chuyển `INTEGER` thành chuỗi, giữ tài khoản và toàn bộ
   hồ sơ, môn, lớp, đăng ký, điểm. `QUAN_LY` được chuẩn hóa thành `ADMIN`.
3. Chuyển các trạng thái tiếng Việt cũ thành enum của đặc tả. Trạng thái không
   nhận diện được sẽ dừng quá trình chuyển đổi và báo lỗi.
4. Hash mật khẩu dạng thô trong DB cũ bằng PBKDF2-HMAC-SHA256; mật khẩu đăng
   nhập của người dùng vẫn giữ nguyên. Các định dạng hash khác chưa được hỗ trợ.
5. Học kỳ cũ mặc định `DONG`. Cửa sổ đăng ký/hạn điểm dùng mốc ngày bắt đầu,
   kết thúc cũ; giáo vụ phải cấu hình lại trước khi mở đăng ký.
6. Lịch cũ chỉ ghi thứ/tiết nên chưa chuyển sang lịch theo giờ.
   Thông tin phòng và lịch gốc được giữ trong báo cáo
   `*.report.json` và backup. Cần tạo lịch chính thức qua `/lich-hoc/`.
   Đăng ký lịch sử vẫn được giữ; đăng ký mới/đăng ký lại bị chặn khi lớp chưa có lịch.
7. Ngày đăng ký cũ chỉ có `YYYY-MM-DD` được biểu diễn thành
   `YYYY-MM-DD 00:00:00`; giờ này là quy ước, **không phải giờ đăng ký thực tế**.
   Báo cáo lưu cả giá trị gốc và giá trị chuyển đổi.
8. Tổng kết được tính lại theo 20/30/50; thiếu điểm thành phần thì `NULL`.
   Báo cáo ghi lại các tổng kết thay đổi; backup giữ dữ liệu gốc.
9. Kiểm tra số bản ghi, FK, vai trò/hồ sơ và integrity trước khi hoàn tất.
   Sau khi chuyển đổi, cần đối chiếu dữ liệu và kiểm tra các luồng nghiệp vụ.

Database v2, backup và báo cáo bị loại khỏi Git vì chứa dữ liệu/tài khoản.
Bảo vệ quyền truy cập thư mục backup và sao lưu trước khi triển khai.

### Phục hồi

Dừng server trước khi phục hồi. Giữ bản DB v2 và báo cáo để đối chiếu. Muốn
chuyển đổi lại, dùng snapshot làm `--source` và một **đích mới** làm `--target`,
sau đó đổi `QLGV_DB_PATH` sang đích mới. Không trỏ backend v2 vào schema 8 bảng
cũ. Muốn chạy phiên bản cũ cần cả mã nguồn cũ lẫn snapshot DB.

## Đăng nhập và phiên

- Database **migrate**: dùng tên đăng nhập và mật khẩu cũ.
- Database **demo**: `admin`, `gv01`, `gv02`, `sv01`, `sv02`, `sv03`;
  mật khẩu chung `DemoOnly2026!`. Không dùng tài khoản này cho production.
- Các nút tài khoản demo trên trang đăng nhập luôn mở khu vực `/demo`,
  dùng database riêng `core\virtual_classroom_demo.db`, tự tạo ở lần khởi động đầu.
  Nhập các tên trên với mật khẩu `DemoOnly2026!` cũng vào khu vực demo.
  Tài khoản cũ vẫn đăng nhập bằng mật khẩu cũ ở khu vực chính.
- Phiên demo và phiên chính được tách biệt, kể cả khi trùng mã tài khoản.
  Thao tác demo không thay đổi dữ liệu đã chuyển đổi. Các tài khoản demo
  dùng chung không được khóa hoặc đổi/đặt lại mật khẩu; có thể tạo tài khoản
  thử khác để kiểm tra các chức năng này. Dữ liệu demo được chia sẻ giữa
  người dùng và lưu lại sau khi khởi động lại.
- Hash có dạng `pbkdf2_sha256$600000$salt$base64_digest`; salt là chuỗi UTF-8,
  không hex-decode; digest dài 32 byte. Xác minh bằng so sánh constant-time.
- API trả bearer token ngẫu nhiên, hết hạn sau 8 giờ. Gửi
  `Authorization: Bearer <access_token>`; Swagger hỗ trợ nút Authorize.
- Đăng xuất thu hồi token; đổi mật khẩu thu hồi tất cả phiên của tài khoản.
  Mỗi request được bảo vệ đều đọc lại trạng thái tài khoản.
- Phiên hiện lưu trong bộ nhớ của **một worker**, mất khi restart/reload.
  Đây là thiết lập phát triển; cần kho phiên dùng chung trước khi triển khai
  nhiều worker/nhiều instance. Khi triển khai thực tế phải dùng HTTPS.

## API

| Phân hệ | API hiện có |
|---|---|
| Xác thực | `POST /auth/login`, `POST /auth/logout`, `PUT /auth/doi-mat-khau` |
| Sinh viên | `GET/POST /sinh-vien/`, `GET /sinh-vien/me`, `GET/PUT/DELETE /sinh-vien/{ma}`, `GET /sinh-vien/thong-ke/tong-quan` |
| Giảng viên | `GET/POST /giang-vien/`, `GET /giang-vien/me`, `GET/PUT/DELETE /giang-vien/{ma_gv}` |
| Môn học | `GET/POST /mon-hoc/`, `GET/PUT/DELETE /mon-hoc/{ma}` |
| Học kỳ | `GET/POST /hoc-ky/`, `GET/PUT/DELETE /hoc-ky/{ma}` |
| Lớp | `GET/POST /lop-hoc-phan/`, `GET/PUT/DELETE /lop-hoc-phan/{ma}` |
| Tra cứu lớp | `GET /lop-hoc-phan/dang-ky-mo`, `GET /lop-hoc-phan/{ma}/sinh-vien` |
| Lịch | `GET/POST /lich-hoc/`, `PUT/DELETE /lich-hoc/{ma}` |
| Đăng ký | `GET/POST /dang-ky/`, `PUT /dang-ky/{ma}/huy`, `PUT /dang-ky/{ma}/dang-ky-lai` |
| Điểm | `GET/POST /diem/`, `PUT /diem/{ma}` |
| Tài khoản | `GET /tai-khoan/`, `PUT /tai-khoan/{ma}/trang-thai`, `PUT /tai-khoan/{ma}/dat-lai-mat-khau` |

Giáo vụ được xem danh sách, khóa/mở và đặt lại mật khẩu tài khoản.
Không có API tạo/xóa tài khoản độc lập hoặc đổi vai trò; tài khoản sinh viên
và giảng viên được tạo cùng hồ sơ.

Mọi API nghiệp vụ yêu cầu đăng nhập. Giáo vụ quản lý hồ sơ sinh viên/giảng viên,
môn học, lịch, học kỳ và lớp; sinh viên chỉ thao tác đăng ký và xem hồ sơ/điểm của mình;
giảng viên chỉ nhập/sửa điểm lớp phụ trách. Giáo vụ không sửa điểm trực tiếp.

Tạo sinh viên hoặc giảng viên đồng thời tạo tài khoản trong cùng giao dịch.
Hủy/đăng ký lại dùng cùng bản ghi đăng ký. Điểm tổng kết do backend tính.
Nếu vi phạm ràng buộc, giao dịch được rollback và API trả `409`;
thông báo lỗi không chứa câu SQL hay mật khẩu. Đầu vào sai trả `422`, thiếu
phiên `401`, thiếu quyền `403`, không tìm thấy `404`.

Thời điểm học kỳ trong API dùng giờ Việt Nam `YYYY-MM-DD HH:MM:SS`, không kèm
offset. Giờ học nhập `HH:MM`. Chi tiết request/response xem OpenAPI.

### Phân quyền đọc và quản lý giảng viên

- Chỉ giáo vụ được xem toàn bộ danh sách và tạo/sửa/xóa hồ sơ giảng viên.
- Giảng viên được xem hồ sơ của mình qua `/giang-vien/me` hoặc mã tương ứng,
  không được xem hồ sơ giảng viên khác. Sinh viên không được xem hồ sơ giảng viên.
- Tài khoản giảng viên được tạo với vai trò `GIAO_VIEN`, mật khẩu được hash
  và không xuất hiện trong response. Lỗi tạo hồ sơ rollback cả tài khoản.
- Email được lưu ở cả tài khoản và hồ sơ, đồng bộ trong cùng giao dịch khi sửa,
  kể cả khi gửi `null`. Email tài khoản trùng bị từ chối và rollback.
- Đổi trạng thái công tác không tự thay đổi trạng thái đăng nhập của tài khoản.

### Danh mục, học kỳ và lớp

- Tài khoản đã đăng nhập được đọc danh sách/chi tiết môn học và học kỳ.
  Chỉ giáo vụ được tạo/sửa/xóa.
- Mã là chuỗi; API cập nhật không cho đổi khóa chính. Chỉ các trường được gửi
  trong request cập nhật mới bị thay đổi.
- Ngày học kỳ dùng `YYYY-MM-DD`. Backend không tự điền thời gian hiện tại
  cho trường bắt buộc; thời điểm không nhận offset hoặc phần lẻ giây.
- Database kiểm tra thứ tự ngày học kỳ và cửa sổ đăng ký, cho phép hai đầu
  bằng nhau. Thu hẹp học kỳ làm lịch hiện có nằm ngoài khoảng bị từ chối.
- Giảng viên chỉ được xem lớp mình phụ trách. Bộ lọc `ma_hoc_ky`,
  `ma_mon_hoc`, `ma_giao_vien` kết hợp bằng `AND`, không mở rộng phạm vi này.
  Giáo vụ và sinh viên được xem danh sách/chi tiết lớp.
- Chỉ giáo vụ được tạo/sửa/xóa lớp. Tạo lớp không tự tạo lịch hoặc đăng ký.
  Sĩ số phải là số nguyên lớn hơn 0.
- Trigger kiểm tra điều kiện phân công giảng viên, sĩ số đang đăng ký,
  xung đột lịch khi đổi giảng viên và phạm vi lịch khi đổi học kỳ.

### Xóa dữ liệu và lịch sử

Các khóa ngoại dùng `RESTRICT`. Khi bản ghi còn được tham chiếu, API từ chối
xóa và trả lỗi:

- Không xóa môn học, học kỳ hoặc giảng viên đang được lớp tham chiếu.
- Không xóa lớp đang được lịch học hoặc đăng ký tham chiếu, kể cả đăng ký đã hủy.
- Lịch sử đăng ký và điểm được giữ lại khi xử lý các danh mục liên quan.
- Xóa hồ sơ sinh viên hoặc giảng viên không mặc nhiên xóa tài khoản liên kết.
  Quản trị tài khoản là công việc riêng.

### Tài khoản và phiên đăng nhập

- Khóa dùng trạng thái `BI_KHOA`, mở khóa dùng `HOAT_DONG`.
- Khóa hoặc đặt lại mật khẩu thu hồi các phiên đã cấp. Mở khóa không
  khôi phục phiên cũ.
- Không tự khóa hoặc dùng chức năng đặt lại mật khẩu cho chính mình.
  Đổi mật khẩu cá nhân yêu cầu mật khẩu cũ; thành công phải đăng nhập lại.
- Nhập sai mật khẩu cũ hiển thị lỗi tại form, không tự đăng xuất.

## Giao diện

- Giáo vụ: quản lý sinh viên, giảng viên, môn học, học kỳ, lớp, lịch học;
  thống kê đăng ký; danh sách tài khoản, khóa/mở và đặt lại mật khẩu.
- Sinh viên: đăng ký/hủy/đăng ký lại, lịch học, kết quả và hồ sơ cá nhân.
- Giảng viên: lớp phụ trách, danh sách sinh viên, lịch dạy, nhập/sửa điểm
  theo từng dòng và hồ sơ cá nhân.
- Bảng đăng ký của sinh viên và danh sách sinh viên theo lớp hiển thị STT;
  mã đăng ký gốc được giữ nguyên để xử lý đăng ký lại, hủy và liên kết điểm.
- Các vai trò có chức năng đổi mật khẩu. Dữ liệu nghiệp vụ lấy từ API;
  khi không tải được dữ liệu, giao diện hiển thị thông báo lỗi.
- Thống kê giảng viên đếm lượt đăng ký theo lớp, không phải số sinh viên
  duy nhất. Lịch dạy còn hiệu lực là số bản ghi lịch có khoảng áp dụng chứa
  ngày hiện tại, không phải tổng số buổi thực tế trong tuần.
- Tổng kết điểm lấy từ backend. Khi lọc bảng điểm, giá trị đang nhập được
  giữ trong bộ nhớ trang; chưa lưu sẽ mất khi tải lại hoặc rời trang.

## Giới hạn

- Lịch cũ cần bảng quy đổi tiết sang giờ chính thức và đối chiếu xung đột
  trước khi sử dụng cho đăng ký mới.
- Phiên đăng nhập trong bộ nhớ chỉ phù hợp một worker. Chưa có quy tắc
  bảo vệ tài khoản giáo vụ cuối cùng ngoài việc cấm tự khóa.
- Chưa hoàn tất kiểm thử nghiệm thu toàn bộ NV01–NV10/KT01–KT26.
- CLI trong `src\services` dùng dữ liệu mô phỏng, tách biệt với ứng dụng web.

## Kiểm thử

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -p "test_*.py" -v
.\.venv\Scripts\python.exe -m core.test_db
```

Bộ kiểm thử SQL/API dùng database tạm, không chỉnh DB ứng dụng. Test migration đọc
DB cũ và tạo đích/backup trong thư mục tạm, xác nhận DB nguồn không thay đổi.
Bao gồm tranh chỗ cuối trên hai kết nối, FK/CHECK/UNIQUE/trigger, quyền API,
khóa tài khoản đang có phiên, đổi mật khẩu, rollback tài khoản/hồ sơ, enum,
ID chuỗi, deadline điểm và dữ liệu demo.

Các bài kiểm thử còn bao gồm CRUD và phân quyền môn học, giảng viên, học kỳ;
đồng bộ email; giao dịch tạo tài khoản/hồ sơ; lọc lớp theo người phụ trách;
các ràng buộc sĩ số, lịch học và khóa ngoại.

## Danh sách đủ 129 test

### SQL — 66 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 1 | `SqlChecks.test_schema_and_seed` | [dòng 43](../tests/test_sql.py#L43) | PASS |
| 2 | `SqlChecks.test_grade_calculation` | [dòng 61](../tests/test_sql.py#L61) | PASS |
| 3 | `SqlChecks.test_demo_password_hashes` | [dòng 78](../tests/test_sql.py#L78) | PASS |
| 4 | `SqlChecks.test_cancel_and_reactivate` | [dòng 99](../tests/test_sql.py#L99) | PASS |
| 5 | `SqlChecks.test_inclusive_dates` | [dòng 121](../tests/test_sql.py#L121) | PASS |
| 6 | `SqlChecks.test_adjacent_times_and_nonoverlapping_dates` | [dòng 132](../tests/test_sql.py#L132) | PASS |
| 7 | `SqlChecks.test_same_date_without_actual_matching_weekday` | [dòng 147](../tests/test_sql.py#L147) | PASS |
| 8 | `SqlChecks.test_delete_unreferenced` | [dòng 155](../tests/test_sql.py#L155) | PASS |
| 9 | `SqlChecks.test_account_profile_transaction_rollback` | [dòng 159](../tests/test_sql.py#L159) | PASS |
| 10 | `SqlChecks.test_competing_final_seat` | [dòng 177](../tests/test_sql.py#L177) | PASS |
| 11 | `SqlChecks.test_closed_semester` | [dòng 235](../tests/test_sql.py#L235) | PASS |
| 12 | `SqlChecks.test_expired_window` | [dòng 236](../tests/test_sql.py#L236) | PASS |
| 13 | `SqlChecks.test_future_window` | [dòng 244](../tests/test_sql.py#L244) | PASS |
| 14 | `SqlChecks.test_duplicate_registration` | [dòng 252](../tests/test_sql.py#L252) | PASS |
| 15 | `SqlChecks.test_full_class` | [dòng 258](../tests/test_sql.py#L258) | PASS |
| 16 | `SqlChecks.test_capacity_decrease` | [dòng 259](../tests/test_sql.py#L259) | PASS |
| 17 | `SqlChecks.test_cancel_graded` | [dòng 265](../tests/test_sql.py#L265) | PASS |
| 18 | `SqlChecks.test_cancel_closed` | [dòng 271](../tests/test_sql.py#L271) | PASS |
| 19 | `SqlChecks.test_inactive_student` | [dòng 277](../tests/test_sql.py#L277) | PASS |
| 20 | `SqlChecks.test_locked_student` | [dòng 283](../tests/test_sql.py#L283) | PASS |
| 21 | `SqlChecks.test_class_without_schedule` | [dòng 289](../tests/test_sql.py#L289) | PASS |
| 22 | `SqlChecks.test_new_cancelled_registration` | [dòng 295](../tests/test_sql.py#L295) | PASS |
| 23 | `SqlChecks.test_registration_identity` | [dòng 303](../tests/test_sql.py#L303) | PASS |
| 24 | `SqlChecks.test_registration_date` | [dòng 309](../tests/test_sql.py#L309) | PASS |
| 25 | `SqlChecks.test_delete_registration` | [dòng 315](../tests/test_sql.py#L315) | PASS |
| 26 | `SqlChecks.test_delete_grade` | [dòng 321](../tests/test_sql.py#L321) | PASS |
| 27 | `SqlChecks.test_duplicate_grade` | [dòng 322](../tests/test_sql.py#L322) | PASS |
| 28 | `SqlChecks.test_grade_below_zero` | [dòng 328](../tests/test_sql.py#L328) | PASS |
| 29 | `SqlChecks.test_grade_above_ten` | [dòng 334](../tests/test_sql.py#L334) | PASS |
| 30 | `SqlChecks.test_grade_nonnumeric` | [dòng 340](../tests/test_sql.py#L340) | PASS |
| 31 | `SqlChecks.test_grade_cancelled` | [dòng 346](../tests/test_sql.py#L346) | PASS |
| 32 | `SqlChecks.test_grade_insert_deadline` | [dòng 352](../tests/test_sql.py#L352) | PASS |
| 33 | `SqlChecks.test_grade_update_deadline` | [dòng 358](../tests/test_sql.py#L358) | PASS |
| 34 | `SqlChecks.test_grade_registration` | [dòng 364](../tests/test_sql.py#L364) | PASS |
| 35 | `SqlChecks.test_account_role` | [dòng 370](../tests/test_sql.py#L370) | PASS |
| 36 | `SqlChecks.test_profile_role` | [dòng 376](../tests/test_sql.py#L376) | PASS |
| 37 | `SqlChecks.test_inactive_teacher` | [dòng 382](../tests/test_sql.py#L382) | PASS |
| 38 | `SqlChecks.test_locked_teacher` | [dòng 388](../tests/test_sql.py#L388) | PASS |
| 39 | `SqlChecks.test_delete_referenced_user` | [dòng 394](../tests/test_sql.py#L394) | PASS |
| 40 | `SqlChecks.test_delete_referenced_student` | [dòng 400](../tests/test_sql.py#L400) | PASS |
| 41 | `SqlChecks.test_delete_referenced_subject` | [dòng 406](../tests/test_sql.py#L406) | PASS |
| 42 | `SqlChecks.test_delete_referenced_class` | [dòng 412](../tests/test_sql.py#L412) | PASS |
| 43 | `SqlChecks.test_missing_fk` | [dòng 418](../tests/test_sql.py#L418) | PASS |
| 44 | `SqlChecks.test_room_insert` | [dòng 424](../tests/test_sql.py#L424) | PASS |
| 45 | `SqlChecks.test_room_update` | [dòng 425](../tests/test_sql.py#L425) | PASS |
| 46 | `SqlChecks.test_teacher_insert` | [dòng 431](../tests/test_sql.py#L431) | PASS |
| 47 | `SqlChecks.test_teacher_update` | [dòng 437](../tests/test_sql.py#L437) | PASS |
| 48 | `SqlChecks.test_teacher_reassign` | [dòng 446](../tests/test_sql.py#L446) | PASS |
| 49 | `SqlChecks.test_student_registration_collision` | [dòng 452](../tests/test_sql.py#L452) | PASS |
| 50 | `SqlChecks.test_student_schedule_update` | [dòng 460](../tests/test_sql.py#L460) | PASS |
| 51 | `SqlChecks.test_student_schedule_insert` | [dòng 466](../tests/test_sql.py#L466) | PASS |
| 52 | `SqlChecks.test_schedule_outside_semester` | [dòng 472](../tests/test_sql.py#L472) | PASS |
| 53 | `SqlChecks.test_semester_shrink` | [dòng 478](../tests/test_sql.py#L478) | PASS |
| 54 | `SqlChecks.test_class_change_semester` | [dòng 484](../tests/test_sql.py#L484) | PASS |
| 55 | `SqlChecks.test_delete_last_schedule` | [dòng 492](../tests/test_sql.py#L492) | PASS |
| 56 | `SqlChecks.test_move_last_schedule` | [dòng 498](../tests/test_sql.py#L498) | PASS |
| 57 | `SqlChecks.test_invalid_date` | [dòng 504](../tests/test_sql.py#L504) | PASS |
| 58 | `SqlChecks.test_invalid_clock` | [dòng 510](../tests/test_sql.py#L510) | PASS |
| 59 | `SqlChecks.test_invalid_weekday` | [dòng 516](../tests/test_sql.py#L516) | PASS |
| 60 | `SqlChecks.test_empty_semester_name` | [dòng 522](../tests/test_sql.py#L522) | PASS |
| 61 | `SqlChecks.test_empty_school_year` | [dòng 523](../tests/test_sql.py#L523) | PASS |
| 62 | `SqlChecks.test_invalid_account_status` | [dòng 524](../tests/test_sql.py#L524) | PASS |
| 63 | `SqlChecks.test_zero_credits` | [dòng 530](../tests/test_sql.py#L530) | PASS |
| 64 | `SqlChecks.test_reactivate_closed` | [dòng 531](../tests/test_sql.py#L531) | PASS |
| 65 | `SqlChecks.test_reactivate_full` | [dòng 540](../tests/test_sql.py#L540) | PASS |
| 66 | `SqlChecks.test_reactivate_collision` | [dòng 549](../tests/test_sql.py#L549) | PASS |

### API — tài khoản, phân quyền và sinh viên — 16 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 67 | `IntegrationTests.test_protected_endpoints` | [dòng 54](../tests/test_integration.py#L54) | PASS |
| 68 | `IntegrationTests.test_login_profiles_and_statistics` | [dòng 68](../tests/test_integration.py#L68) | PASS |
| 69 | `IntegrationTests.test_bad_password` | [dòng 81](../tests/test_integration.py#L81) | PASS |
| 70 | `IntegrationTests.test_demo_login_roles_and_database_isolation` | [dòng 89](../tests/test_integration.py#L89) | PASS |
| 71 | `IntegrationTests.test_password_change_does_not_revoke_other_database_session` | [dòng 130](../tests/test_integration.py#L130) | PASS |
| 72 | `IntegrationTests.test_shared_demo_credentials_cannot_be_changed_or_locked` | [dòng 152](../tests/test_integration.py#L152) | PASS |
| 73 | `IntegrationTests.test_locked_account_invalidates_session` | [dòng 179](../tests/test_integration.py#L179) | PASS |
| 74 | `IntegrationTests.test_logout_revokes_token` | [dòng 195](../tests/test_integration.py#L195) | PASS |
| 75 | `IntegrationTests.test_password_change` | [dòng 204](../tests/test_integration.py#L204) | PASS |
| 76 | `IntegrationTests.test_student_scope` | [dòng 228](../tests/test_integration.py#L228) | PASS |
| 77 | `IntegrationTests.test_teacher_class_schedule_scope` | [dòng 241](../tests/test_integration.py#L241) | PASS |
| 78 | `IntegrationTests.test_student_create_update_delete` | [dòng 250](../tests/test_integration.py#L250) | PASS |
| 79 | `IntegrationTests.test_atomic_account_profile_failure` | [dòng 275](../tests/test_integration.py#L275) | PASS |
| 80 | `IntegrationTests.test_duplicate_username` | [dòng 294](../tests/test_integration.py#L294) | PASS |
| 81 | `IntegrationTests.test_delete_referenced_student` | [dòng 311](../tests/test_integration.py#L311) | PASS |
| 82 | `IntegrationTests.test_invalid_input` | [dòng 320](../tests/test_integration.py#L320) | PASS |

### API — môn học — 10 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 83 | `IntegrationTests.test_courses_require_authentication` | [dòng 334](../tests/test_integration.py#L334) | PASS |
| 84 | `IntegrationTests.test_courses_student_teacher_read_only` | [dòng 376](../tests/test_integration.py#L376) | PASS |
| 85 | `IntegrationTests.test_course_admin_create_read_update_delete` | [dòng 430](../tests/test_integration.py#L430) | PASS |
| 86 | `IntegrationTests.test_course_create_trims_names_and_has_no_credit_ceiling` | [dòng 499](../tests/test_integration.py#L499) | PASS |
| 87 | `IntegrationTests.test_course_duplicate_id_and_write_recovery` | [dòng 532](../tests/test_integration.py#L532) | PASS |
| 88 | `IntegrationTests.test_course_missing_id_returns_404` | [dòng 587](../tests/test_integration.py#L587) | PASS |
| 89 | `IntegrationTests.test_course_string_primary_keys_are_not_coerced` | [dòng 605](../tests/test_integration.py#L605) | PASS |
| 90 | `IntegrationTests.test_course_create_invalid_input` | [dòng 656](../tests/test_integration.py#L656) | PASS |
| 91 | `IntegrationTests.test_course_update_invalid_input_preserves_data` | [dòng 714](../tests/test_integration.py#L714) | PASS |
| 92 | `IntegrationTests.test_course_delete_referenced_course_and_write_recovery` | [dòng 762](../tests/test_integration.py#L762) | PASS |

### API — giảng viên — 10 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 93 | `IntegrationTests.test_teacher_write_permissions` | [dòng 913](../tests/test_integration.py#L913) | PASS |
| 94 | `IntegrationTests.test_teacher_read_permissions` | [dòng 945](../tests/test_integration.py#L945) | PASS |
| 95 | `IntegrationTests.test_teacher_create_account_password_and_login` | [dòng 997](../tests/test_integration.py#L997) | PASS |
| 96 | `IntegrationTests.test_teacher_create_conflicts_are_atomic_and_recover` | [dòng 1065](../tests/test_integration.py#L1065) | PASS |
| 97 | `IntegrationTests.test_teacher_partial_update_and_email_sync` | [dòng 1151](../tests/test_integration.py#L1151) | PASS |
| 98 | `IntegrationTests.test_teacher_duplicate_email_update_rolls_back_and_recovers` | [dòng 1237](../tests/test_integration.py#L1237) | PASS |
| 99 | `IntegrationTests.test_teacher_invalid_updates_preserve_profile_and_account` | [dòng 1300](../tests/test_integration.py#L1300) | PASS |
| 100 | `IntegrationTests.test_teacher_missing_profile_returns_404` | [dòng 1334](../tests/test_integration.py#L1334) | PASS |
| 101 | `IntegrationTests.test_teacher_delete_unreferenced_profile_keeps_account` | [dòng 1354](../tests/test_integration.py#L1354) | PASS |
| 102 | `IntegrationTests.test_teacher_delete_referenced_profile_is_restricted` | [dòng 1410](../tests/test_integration.py#L1410) | PASS |

### API — học kỳ và lớp học phần — 15 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 103 | `IntegrationTests.test_p10_academic_authentication_and_write_permissions` | [dòng 1580](../tests/test_integration.py#L1580) | PASS |
| 104 | `IntegrationTests.test_p10_semester_crud_defaults_partial_update_and_sql_format` | [dòng 1635](../tests/test_integration.py#L1635) | PASS |
| 105 | `IntegrationTests.test_p10_semester_validation_create_and_update` | [dòng 1741](../tests/test_integration.py#L1741) | PASS |
| 106 | `IntegrationTests.test_p10_semester_check_constraints_and_equal_boundaries` | [dòng 1824](../tests/test_integration.py#L1824) | PASS |
| 107 | `IntegrationTests.test_p10_semester_duplicate_missing_and_exact_string_ids` | [dòng 1892](../tests/test_integration.py#L1892) | PASS |
| 108 | `IntegrationTests.test_p10_semester_reference_and_schedule_range_rollback` | [dòng 1952](../tests/test_integration.py#L1952) | PASS |
| 109 | `IntegrationTests.test_p10_class_crud_defaults_partial_update_and_exact_ids` | [dòng 1995](../tests/test_integration.py#L1995) | PASS |
| 110 | `IntegrationTests.test_p10_class_validation_create_and_update` | [dòng 2102](../tests/test_integration.py#L2102) | PASS |
| 111 | `IntegrationTests.test_p10_class_fk_duplicate_missing_and_write_recovery` | [dòng 2164](../tests/test_integration.py#L2164) | PASS |
| 112 | `IntegrationTests.test_p10_class_assignment_requires_eligible_teacher` | [dòng 2236](../tests/test_integration.py#L2236) | PASS |
| 113 | `IntegrationTests.test_p10_class_filters_preserve_teacher_scope` | [dòng 2304](../tests/test_integration.py#L2304) | PASS |
| 114 | `IntegrationTests.test_p10_class_capacity_rollback_and_exact_active_count` | [dòng 2389](../tests/test_integration.py#L2389) | PASS |
| 115 | `IntegrationTests.test_p10_class_teacher_conflict_and_semester_range_rollback` | [dòng 2436](../tests/test_integration.py#L2436) | PASS |
| 116 | `IntegrationTests.test_p10_class_delete_with_schedule_only_is_restricted` | [dòng 2528](../tests/test_integration.py#L2528) | PASS |
| 117 | `IntegrationTests.test_p10_class_delete_with_registration_only_is_restricted` | [dòng 2564](../tests/test_integration.py#L2564) | PASS |

### API — đăng ký, điểm, lịch và hạ tầng — 10 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 118 | `IntegrationTests.test_register_cancel_reactivate` | [dòng 2648](../tests/test_integration.py#L2648) | PASS |
| 119 | `IntegrationTests.test_full_class_and_grade_cancellation` | [dòng 2669](../tests/test_integration.py#L2669) | PASS |
| 120 | `IntegrationTests.test_registration_ownership` | [dòng 2685](../tests/test_integration.py#L2685) | PASS |
| 121 | `IntegrationTests.test_teacher_grade_permissions` | [dòng 2701](../tests/test_integration.py#L2701) | PASS |
| 122 | `IntegrationTests.test_grade_creation` | [dòng 2727](../tests/test_integration.py#L2727) | PASS |
| 123 | `IntegrationTests.test_grade_deadline_independent_of_registration_state` | [dòng 2758](../tests/test_integration.py#L2758) | PASS |
| 124 | `IntegrationTests.test_schedule_contract` | [dòng 2786](../tests/test_integration.py#L2786) | PASS |
| 125 | `IntegrationTests.test_class_capacity_error` | [dòng 2801](../tests/test_integration.py#L2801) | PASS |
| 126 | `IntegrationTests.test_connection_pragmas` | [dòng 2807](../tests/test_integration.py#L2807) | PASS |
| 127 | `IntegrationTests.test_static_frontend` | [dòng 2812](../tests/test_integration.py#L2812) | PASS |

### Migration — 2 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 128 | `MigrationTests.test_preserves_source_counts_and_backup` | [dòng 2818](../tests/test_integration.py#L2818) | PASS |
| 129 | `MigrationTests.test_invalid_source_does_not_publish` | [dòng 2876](../tests/test_integration.py#L2876) | PASS |

