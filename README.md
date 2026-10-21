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
git clone https://github.com/ntphu1998-ctrl/Quan_Ly_Giao_Vu.git
cd Quan_Ly_Giao_Vu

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
  `core\QLGiaoVu_v2.db` và đặt đúng vị trí trên máy mới. Không chạy lại
  `--demo` hoặc `--migrate` vào file này.
- **Cần giữ cả dữ liệu ở khu vực demo:** chép thêm `core\QLGiaoVu_demo.db`.
  Nếu không chép, ứng dụng sẽ tự tạo dữ liệu demo mới khi khởi động.
- Các database v2/demo không được đưa lên Git. Clone repository không mang
  theo những thay đổi dữ liệu đã nhập trên máy cũ.
- Phiên đăng nhập không đi theo database; người dùng cần đăng nhập lại trên
  máy mới.

Mặc định ứng dụng dùng `core\QLGiaoVu_v2.db`. File `Quan_Ly_Giao_Vu.db`
ở thư mục gốc không phải database của ứng dụng web hiện tại.
Nếu đặt database ở nơi khác, khai báo đường dẫn **trước khi kiểm tra DB hoặc chạy server**:

```powershell
$env:QLGV_DB_PATH = 'C:\duong-dan\QLGiaoVu_v2.db'
.\.venv\Scripts\python.exe -m core.test_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Biến môi trường trong ví dụ chỉ có hiệu lực ở terminal hiện tại; cần đặt lại
khi mở terminal mới. Trên macOS/Linux dùng
`export QLGV_DB_PATH='/duong-dan/QLGiaoVu_v2.db'`.
Database demo được đặt cùng thư mục với database chính, tên `QLGiaoVu_demo.db`.

## Các cách khởi tạo database khác

Không chạy các lệnh này nếu đã có database v2 cần sử dụng.

```powershell
# Chuyển database 8 bảng cũ core\QLGiaoVu.db sang database v2.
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

Schema nằm ở [core/QL_GiaoVu.sql](core/QL_GiaoVu.sql): 9 bảng, 44 trigger,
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
  dùng database riêng `core\QLGiaoVu_demo.db`, tự tạo ở lần khởi động đầu.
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
