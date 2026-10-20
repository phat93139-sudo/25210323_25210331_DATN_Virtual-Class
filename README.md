# Quản lý giáo vụ

Dự án IE221 – Kỹ thuật lập trình Python. Backend FastAPI/SQLAlchemy, giao diện
HTML/CSS/JavaScript và SQLite theo đặc tả nghiệp vụ 9 bảng.

## Cài đặt và chạy

Python 3.10 trở lên. Chạy các lệnh tại thư mục gốc repository:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Chọn **một** phương án khởi tạo:

```powershell
# Chuyển dữ liệu thật từ core\QLGiaoVu.db sang database v2 riêng.
python -m core.setup_db --migrate

# HOẶC tạo database mới với dữ liệu demo, không chạy trên database đã tồn tại.
python -m core.setup_db --demo

# HOẶC chỉ tạo schema, không có dữ liệu.
python -m core.setup_db --empty
```

Cả ba lệnh đều từ chối ghi đè đích đã tồn tại. Không cần chạy lại setup mỗi lần
khởi động. Có thể dùng `--source` và `--target` để chỉ định đường dẫn khác.

```powershell
python -m core.test_db
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Giao diện: <http://127.0.0.1:8000/frontend/login.html>
- Swagger/OpenAPI: <http://127.0.0.1:8000/docs>
- Mặc định ứng dụng dùng `core\QLGiaoVu_v2.db`, không dùng database rỗng
  `Quan_Ly_Giao_Vu.db` ở thư mục gốc.
- Để chọn DB khác: đặt `$env:QLGV_DB_PATH = 'C:\duong-dan\database.db'` trước
  khi khởi động. Đường dẫn được xử lý tuyệt đối, không phụ thuộc thư mục chạy.
- Có thể dùng Live Server cổng 5500; frontend sẽ gọi API cổng 8000.

## Database và migration

Schema chuẩn ở [core/QL_GiaoVu.sql](core/QL_GiaoVu.sql): 9 bảng, 44 trigger,
PK/FK dạng `TEXT`, `RESTRICT`, trạng thái chuẩn, kiểm tra lịch/sĩ số/thời hạn
và tổng kết điểm 20% bài tập + 30% giữa kỳ + 50% cuối kỳ.

**Không dùng `Base.metadata.create_all()` để thay thế script**: trigger và các
ràng buộc SQLite phải được tạo bằng script đã kiểm thử. Script SQL nguyên bản
có dữ liệu demo; công cụ setup tách phần này khi migrate hoặc tạo schema rỗng.
Mỗi kết nối SQLAlchemy bật `foreign_keys`, `recursive_triggers` và
`busy_timeout=5000`. Backend kiểm tra schema khi khởi động, không tự tạo DB rỗng.

Migration có các đặc điểm:

1. Chụp snapshot SQLite vào `core\backups\legacy-<timestamp>.db` trước khi đọc.
   Không sửa DB nguồn. Tạo và kiểm tra DB đích trong file tạm, chỉ công bố
   đích khi chuyển đổi thành công; nếu lỗi thì không để lại DB đích dở dang.
2. Giữ mã cũ bằng cách chuyển `INTEGER` thành chuỗi, giữ tài khoản và toàn bộ
   hồ sơ, môn, lớp, đăng ký, điểm. `QUAN_LY` được chuẩn hóa thành `ADMIN`.
3. Chuyển các trạng thái tiếng Việt cũ thành enum của đặc tả. Trạng thái không
   nhận diện được gây lỗi rõ ràng, không tự gán mặc định.
4. Hash mật khẩu dạng thô trong DB cũ bằng PBKDF2-HMAC-SHA256; mật khẩu đăng
   nhập của người dùng vẫn giữ nguyên. Hash cũ có dấu hiệu định dạng khác
   không được tự đoán cách xác minh.
5. Học kỳ cũ mặc định `DONG`. Cửa sổ đăng ký/hạn điểm dùng mốc ngày bắt đầu,
   kết thúc cũ; giáo vụ phải cấu hình lại trước khi mở đăng ký.
6. Lịch cũ chỉ ghi thứ/tiết, chưa có bảng quy đổi tiết sang giờ. Không đoán giờ
   hoặc tạo lịch giả. Nguyên văn phòng/lịch được giữ trong báo cáo
   `*.report.json` và backup. Cần tạo lịch chính thức qua `/lich-hoc/`.
   Đăng ký lịch sử vẫn được giữ; đăng ký mới/đăng ký lại bị chặn khi lớp chưa có lịch.
7. Ngày đăng ký cũ chỉ có `YYYY-MM-DD` được biểu diễn thành
   `YYYY-MM-DD 00:00:00`; giờ này là quy ước, **không phải giờ đăng ký thực tế**.
   Báo cáo lưu cả giá trị gốc và giá trị chuyển đổi.
8. Tổng kết được tính lại theo 20/30/50; thiếu điểm thành phần thì `NULL`.
   Báo cáo ghi từng tổng kết cũ/mới thay đổi; backup giữ dữ liệu nguyên bản.
9. Kiểm tra số bản ghi, FK, vai trò/hồ sơ và integrity trước khi hoàn tất.
   Migration chưa thay thế việc nghiệm thu nghiệp vụ trên dữ liệu thật.

Database v2, backup và báo cáo bị loại khỏi Git vì chứa dữ liệu/tài khoản.
Bảo vệ quyền truy cập thư mục backup và sao lưu trước khi triển khai.

### Phục hồi

Dừng server trước khi phục hồi. Giữ bản DB v2 và báo cáo để đối chiếu. Muốn
chuyển đổi lại, dùng snapshot làm `--source` và một **đích mới** làm `--target`,
sau đó đổi `QLGV_DB_PATH` sang đích mới. Không trỏ backend v2 vào schema 8 bảng
cũ. Muốn chạy nguyên bản cũ cần cả mã nguồn cũ lẫn snapshot DB.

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

## Các API đã tích hợp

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
Hủy/đăng ký lại dùng cùng dòng đăng ký. Tổng kết không được gửi từ client. Lỗi ràng buộc được
rollback và trả `409`, không trả SQL/mật khẩu; đầu vào sai trả `422`, thiếu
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

Các khóa ngoại dùng `RESTRICT`. API không tự cascade hoặc xóa dữ liệu liên
quan để ép thao tác xóa thành công:

- Không xóa môn học, học kỳ hoặc giảng viên đang được lớp tham chiếu.
- Không xóa lớp đang được lịch học hoặc đăng ký tham chiếu, kể cả đăng ký đã hủy.
- Không xóa lịch sử đăng ký hoặc điểm để vượt ràng buộc.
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
  lỗi tải dữ liệu không được biểu diễn thành số 0 hoặc danh sách rỗng giả.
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
- Chưa nghiệm thu toàn bộ NV01–NV10/KT01–KT26 end-to-end. Tests SQL/API
  và kiểm tra trình duyệt không thay thế nghiệm thu theo đặc tả.
- CLI trong `src\services` là bản demo, không dùng làm giao diện DB v2.

## Kiểm thử

```powershell
python -m unittest discover -s tests -p "test_*.py" -v
python -m core.test_db
```

Tests SQL/API dùng database tạm, không chỉnh DB ứng dụng. Test migration đọc
DB cũ và tạo đích/backup trong thư mục tạm, xác nhận DB nguồn không thay đổi.
Bao gồm tranh chỗ cuối trên hai kết nối, FK/CHECK/UNIQUE/trigger, quyền API,
khóa tài khoản đang có phiên, đổi mật khẩu, rollback tài khoản/hồ sơ, enum,
ID chuỗi, deadline điểm và dữ liệu demo.

Các nhóm tests được bổ sung cho CRUD/phân quyền môn học và giảng viên,
tính nguyên tử khi tạo tài khoản/hồ sơ, đồng bộ email, CRUD/validation học kỳ,
bộ lọc lớp theo quyền sở hữu và các ràng buộc sĩ số/lịch/tham chiếu.
Đây là phạm vi tests trong mã nguồn; cần chạy lại để xác nhận kết quả trên
môi trường hiện tại, không thay thế nghiệm thu KT01–KT26 end-to-end.
