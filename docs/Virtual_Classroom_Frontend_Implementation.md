# UIT Virtual Classroom · Chỉ dẫn triển khai frontend cho Codex

**Phạm vi:** cập nhật frontend trong repo capstone hiện tại  
**Ngày:** 15.11.2026  
**Tài liệu đi cùng:** `Virtual_Classroom_Kickoff.pdf`, bản 0.2

## 1. Nhiệm vụ

Triển khai giao diện Virtual Classroom trên bộ khung Giáo vụ đã có. Dùng toàn bộ frame Figma người dùng cung cấp để tái hiện bố cục, tiếng Việt, thành phần, thứ tự màn hình, tương tác và các trạng thái. Nối các dữ liệu và thao tác mà backend hiện tại thực sự hỗ trợ. Các nghiệp vụ mới chưa có API cần được thể hiện bằng trạng thái thật của hệ thống hoặc bằng bản mô phỏng có nhãn rõ để có thể demo toàn luồng.

**Thứ tự ưu tiên khi có khác biệt**

1. Yêu cầu và chỉnh sửa đã được người dùng xác nhận.
2. Frame Figma và liên kết prototype được cung cấp cho lần triển khai. Sử dụng ID của từng frame và inspect frame đầy đủ, thay vì đoán từ tên section hoặc ảnh thu nhỏ.
3. Repo hiện tại là nguồn cho hợp đồng API, dữ liệu, phân quyền, định tuyến và hành vi Giáo vụ.
4. Kick-off và tài liệu này hướng dẫn phạm vi, tích hợp và kiểm thử. Các giả định trong hai file cần nhường chỗ cho thiết kế hoặc mã nguồn mới hơn.

Hai yêu cầu đã xác nhận cần được đối chiếu với frame mới:

- **Bảng nhận nội dung chia sẻ màn hình trực tiếp**, gồm tab, cửa sổ hoặc màn hình. Slide trong thiết kế là dữ liệu minh họa. Giữ Board Focus theo frame. Từ bảng hoặc Board Focus cho phép mở phần chia sẻ đủ lớn để đọc, có đường quay về đúng góc nhìn trước đó, kể cả bằng Esc.
- **Có thêm nguồn phân nhóm Excel** bên cạnh Ngẫu nhiên, Thủ công và Cân bằng. Luồng là **nhập → xem trước → tạo/mở phòng → đưa sinh viên đã được xếp vào đúng nhóm** khi giảng viên bắt đầu. Có thể dùng một lần bấm để mở nhóm sau khi danh sách đã được chuẩn bị và duyệt. Giữ thông báo được phân nhóm, trạng thái đang vào phòng và bước xác nhận gọi về. Nếu prototype mới mô tả cách chuyển phòng khác, ghi rõ điểm khác biệt và yêu cầu cần quyết định.

[Thiết kế Figma](https://www.figma.com/design/VMk65XhQFiwALyG4qmNJWh/Untitled?node-id=0-1) · [Repo capstone](https://github.com/phat93139-sudo/25210323_25210331_DATN_Virtual-Class)

## 2. Bắt đầu trong repo đang mở

- Đọc `AGENTS.md` nếu có và kiểm tra `git status`. Lấy mã trên nhánh hiện tại làm chuẩn, kể cả khi khác snapshot `56809ef` đã rà trước đó. Giữ các thay đổi của người dùng.
- Dùng hướng dẫn trong `README.md` để chạy app và tạo database mẫu khi cần. Điểm chạy bản đã rà là `python -m uvicorn app.main:app`. Thử trên dữ liệu demo hoặc database tạm. Tránh khởi tạo đè database đang dùng.
- Đối chiếu frame ở kích thước **1440 × 900** trước, sau đó kiểm tra desktop hẹp hơn. Nếu người dùng đưa link và công cụ Figma truy cập được, lấy context và ảnh theo từng frame. Nếu được cung cấp PNG, dùng PNG làm chuẩn trực quan và ghi riêng những tương tác chưa xác nhận được.
- Chụp trạng thái cơ bản của trang Giáo vụ trước khi chỉnh để kiểm tra hồi quy. Lập bảng trong phần bàn giao gồm frame ID, route hoặc trạng thái giao diện, thao tác, nguồn dữ liệu thật hay mock và kết quả kiểm tra. Một frame có thể là trạng thái của cùng một trang, ví dụ reconnect, giơ tay hoặc modal xác nhận.

### Các điểm nối đã thấy trong mã

| Vị trí | Cách dùng trong đợt frontend |
|---|---|
| `app/main.py` | FastAPI phục vụ `/frontend` và có app riêng dưới `/demo`. Trang mới nằm trong thư mục static sẵn có. Kiểm tra cả hai đường dẫn. |
| `frontend/login.html`, `frontend/app.js` | Dùng luồng đăng nhập đang có và hợp đồng `POST /auth/login`. Mã hiện có xác định API base theo môi trường và gửi Bearer token. Khi tách helper để dùng chung, giữ hành vi của cả trang cũ. |
| `frontend/teacher.html`, `initializeTeacherWorkspace()` và `renderClasses()` | Gắn CTA **Mở lớp** ở danh sách lớp giảng viên. Nút mở phiên lớp ảo cần có nghĩa riêng với CRUD **Tạo lớp** của Giáo vụ. Giữ các thao tác xem sinh viên, lịch và nhập điểm. |
| `frontend/student.html`, `initializeStudentWorkspace()` và `renderMyRegistrations()` | Gắn luồng **Vào lớp ngay** theo đúng thiết kế; cho phép tới màn chuẩn bị từ lớp phù hợp. Giữ đăng ký, hủy/đăng ký lại, lịch và kết quả. |
| `api/lop.py`, `api/dangky.py`, `api/lichhoc.py` | Đọc lớp, đăng ký và lịch qua API sẵn có. API roster `GET /lop-hoc-phan/{ma}/sinh-vien` dành cho giảng viên được phân công và giáo vụ, có thể trả cả đăng ký đã hủy. Không gọi roster bằng phiên sinh viên. |
| `api/dependencies.py` | Phiên đăng nhập hiện nằm trong bộ nhớ và gắn với database tương ứng. Tái sử dụng cách phân biệt môi trường chính và demo, kể cả khi điều hướng giữa các trang mới. |

Các điểm nối trên mô tả snapshot đã đọc, không giả định có endpoint học trực tiếp, Microsoft SSO hoặc quyền Lớp trưởng trong backend hiện tại.

## 3. Bản đồ các frame

ID dưới đây thuộc file Figma đã rà. Nếu người dùng cung cấp frame mới, cập nhật bảng đối chiếu trong phần bàn giao và dùng các frame được cung cấp mới nhất. Tên rút gọn trong bảng phục vụ tìm màn, còn nhãn hiển thị lấy từ frame.

| Nhóm | Frame ID và nội dung |
|---|---|
| **A · Authentication** | `1:101` đăng nhập · `1:167` tạo tài khoản · `1:239` đặt lại mật khẩu · `1:288` chọn vai trò |
| **B · Student** | `1:339` tổng quan · `1:605` chuẩn bị vào lớp · `1:658` hồ sơ và avatar |
| **C · Main Classroom** | `1:827` lớp 2.5D và chat · `1:998` FPP · `1:1095` Board Focus · `1:1206` người học và giơ tay · `1:1474` chat lớp, tin ghim · `1:1653` quiz trong lớp |
| **D · Teacher** | `1:1798` tổng quan · `1:1989` quản lý lớp · `1:2196` đang trình chiếu · `1:2389` theo dõi lớp · `1:2703` danh sách và điểm danh · `1:3169` tạo quiz · `1:3383` thông báo · `1:3546` điều khiển trong lớp |
| **E · Breakout Rooms** | `1:3719` thiết lập · `1:3925` xem trước · `1:4227` phân nhóm thủ công · `1:4528` đã tạo phòng · `1:4860` phòng nhóm · `1:5030` thành viên đang trình bày · `1:5198` theo dõi nhóm |
| **F · Collaboration Tools** | `1:5584` bảng trắng · `1:5662` công cụ trong phòng nhóm · `1:5810` bảng nhiệm vụ · `1:5981` nộp kết quả |
| **G · System States** | `1:6158` đang tải · `1:6208` chưa có buổi học · `1:6307` mất kết nối · `1:6324` kết nối lại · `1:6336` thiếu quyền · `1:6353` xác nhận gọi về · `1:6463` lỗi WebGL và chế độ 2D · `1:6482` kết thúc buổi |

## 4. Hành vi theo workflow

### A và B · Đăng nhập và chuẩn bị

- **Đăng nhập:** giữ form, lỗi đăng nhập, trạng thái chờ và điều hướng dựa vào vai trò server trả về. Nếu ô Figma ghi **MSSV / Email** nhưng repo chỉ nhận tên đăng nhập, gửi theo hợp đồng sẵn có và dùng chỉ dẫn phù hợp ở UI. Không suy đoán cách quy đổi email và MSSV. Microsoft SSO, tạo tài khoản công khai và gửi email đặt lại mật khẩu chỉ bật thật khi đã có API hoặc nhà cung cấp xác thực tương ứng.
- **Chọn vai trò:** trình bày các lựa chọn theo thiết kế. Vai trò khả dụng lấy từ tài khoản, không lấy từ lựa chọn trên màn hình. Lớp trưởng, nhóm trưởng hoặc chế độ “Xem như” là quyền theo lớp/nhóm hoặc trạng thái xem thử. Việc bấm nút không tự cấp quyền.
- **Sinh viên:** từ **Tổng quan → Vào lớp ngay → màn chuẩn bị → Vào lớp học**. Màn chuẩn bị hiển thị đúng lớp, avatar, micro khi vào, góc nhìn, chỗ ngồi và trạng thái kết nối. Kiểm tra alias asset/chỗ ngồi thật khi có. Nếu chưa có quyền micro, hiển thị thông báo và vẫn cho xem nội dung nếu quyền vào lớp hợp lệ. Quay lại đưa sinh viên về đúng trang trước. Khi chưa có phiên, dẫn tới trạng thái `1:6208`.

### C · Lớp chính

- Dựng một lớp giao diện dùng chung cho giảng viên và sinh viên, kết hợp cảnh, thanh thông tin, thanh góc nhìn, điều khiển dưới và panel bên phải theo Figma. Các panel **Chat**, **Người học**, **Tài liệu** là các trạng thái của cùng phiên, giữ đúng tab và dữ liệu khi đổi góc nhìn nếu thiết kế cho phép.
- **2.5D, FPP, Board Focus, Group View và Theo giảng viên** là điều khiển trong cùng phòng. Board Focus dùng cùng nguồn đang hiện trên bảng. Khi thu nhỏ hoặc nhấn Esc, khôi phục camera và trạng thái thao tác trước đó. Giữ tỷ lệ hình ảnh. Đi vào hoặc ra Board Focus không tự chuyển phòng thoại.
- Mỗi avatar và hàng chờ dùng ID người tham gia. Giơ và hạ tay cập nhật đồng bộ giữa panel và cảnh khi đã có nguồn dữ liệu tương ứng. Mời phát biểu hiện lời mời, phần bật micro vẫn theo quyền và thao tác của người học.
- Dùng asset phòng/avatar đã được cung cấp và có quyền sử dụng. Nếu thiếu GLB, dùng ảnh cảnh hoặc mô hình đơn giản được cấp cho chế độ xem thử, thể hiện đúng giới hạn. Giữ nút **Mở chế độ 2D** và các công cụ web khả dụng khi WebGL lỗi. Ảnh Figma là tài liệu đối chiếu, không dùng ảnh chụp cả UI làm giao diện tương tác.

### D · Giảng viên

- Từ **Tổng quan → Bắt đầu giảng** hoặc **Quản lý lớp → Mở lớp** mở đúng lớp. Khi phiên đã mở, đi vào phiên đó. Khi chưa có API, mô phỏng hai trạng thái này trong bộ dữ liệu demo và ghi rõ.
- Dựng các màn điều khiển, theo dõi lớp, điểm danh, quiz và thông báo đúng Figma. Giữ phân quyền theo lớp. Điểm danh, ghi hình, thống kê thời gian thực hoặc phát thông báo thật chỉ hiển thị thành công khi có tín hiệu xác nhận. Dashboard và số liệu tương tác mẫu cần gắn nhãn demo.
- Giao diện giảng viên dùng chung phòng, thêm bảng điều khiển và hành động dành riêng cho giảng viên; quay lại hoặc kết thúc phiên theo các trạng thái đã thiết kế. Thông báo “Theo giảng viên” và lời mời xem bảng phải phù hợp với quyền lựa chọn của người học trong frame.

### E và F · Chia nhóm và cộng tác

1. Mở **Group Meeting · Chia nhóm thảo luận** từ bảng điều khiển. Thiết lập cách chia, số nhóm, thời lượng và các quyền có trong frame. Nhập Excel là một nguồn danh sách, sử dụng cùng màn xem trước.
2. Ở **Xem trước phân nhóm**, hiển thị người đã xếp, người chưa xếp và lỗi đọc/đối chiếu. Dùng **MSSV** hoặc email đã liên kết với tài khoản, giữ mã dưới dạng chuỗi. Báo trường thiếu, mã lạ, người ngoài lớp và mã xuất hiện nhiều lần. Với backend hiện tại, lọc roster theo `trang_thai === "DANG_KY"` để dựng preview. Khi triển khai thật, backend phải đối chiếu và duyệt lại.
3. Giữ các màn **Chỉnh thủ công → Tạo phòng → Đã tạo phòng → Theo dõi trực tiếp**. Phòng nhóm hiển thị đúng thành viên, đồng hồ, kênh chat, nút **Mời giảng viên** và trạng thái trình bày. Khi đang demo, timer và chuyển vai trò phải phản ánh trạng thái demo chứ không báo đã kết nối thoại thật.
4. Chat cả lớp và chat nhóm là hai kênh riêng. Mở chat hay bảng không tự đổi phòng thoại. Khi tính năng media đã nối, mỗi người chỉ có một phòng thoại hoạt động và bảng chung có thể tiếp tục hiển thị. Nội dung nhóm khác, quyền nhóm trưởng và việc vào nhóm phải được server kiểm soát khi nối backend.
5. **Kết thúc & gọi về lớp** mở modal xác nhận. Bấm **Hủy** đóng modal và giữ thảo luận. Xác nhận mới chuyển trạng thái gọi về, hiển thị đếm ngược nếu frame yêu cầu, rồi quay lại đúng phiên lớp chính.
6. Dựng màn bảng trắng, nhiệm vụ và nộp kết quả theo frame. Các thao tác có thể mô phỏng trong demo. Trường hợp chỉ nhóm trưởng được nộp cần có hai trạng thái giao diện. Khi tích hợp thật, máy chủ sẽ xác nhận người gửi và quyền.

### G · Trạng thái hệ thống

- Hiển thị loading theo tải dữ liệu, asset và kết nối thực tế; tránh dùng tỷ lệ cố định của frame làm trạng thái thật.
- Xử lý chưa có phiên, lỗi quyền, mất kết nối, đang kết nối lại, lỗi WebGL và kết thúc. Thử lại lấy trạng thái mới nhất trước khi khôi phục chỗ ngồi/nhóm. Nếu kết nối trở lại sau khi phiên kết thúc, hiện màn kết thúc.
- Phím tắt theo Figma cần bỏ qua khi người dùng đang gõ vào input, textarea hoặc vùng soạn thảo. Màn hình/modal cần có nhãn, focus bàn phím và hành vi quay lại phù hợp.

## 5. Phạm vi triển khai và cấu trúc frontend

**Giữ stack hiện tại làm mặc định.** Tổ chức frontend mới theo HTML/CSS/JS module hoặc theo cấu trúc mới đã có trong repo lúc triển khai. Nên có vùng riêng như `frontend/virtual-classroom/` với trang, CSS theo phạm vi, module API, trạng thái và module cảnh. Tên đó là gợi ý. Thêm gói build hoặc Three.js khi repo/asset và môi trường chạy thực sự cần, rồi ghi cách chạy. Giữ CSS mới khỏi thay đổi ngoài ý muốn các trang Giáo vụ.

| Nhóm hành vi | Cách triển khai ở đợt frontend |
|---|---|
| Đăng nhập, thông tin người dùng, lớp, lịch, đăng ký và roster theo quyền | Dùng API hiện có. Bảo toàn thông báo lỗi, kiểm tra quyền và chế độ demo của app. |
| Avatar, camera, panel, nút, modal, chat/quiz/nhóm mẫu | Triển khai tương tác có trạng thái. Dùng fixture có nhãn Demo cho dữ liệu mẫu, có thể tua lại kịch bản. |
| Phiên realtime, token phòng, thoại, kết quả nộp, thông báo, SSO | Tích hợp khi hợp đồng đã tồn tại. Nếu chưa có, chuẩn bị adapter hoặc trạng thái phù hợp và ghi việc còn thiếu trong bàn giao. |
| Chia sẻ thật và 3D thật | Dùng nguồn/asset có sẵn khi có. Demo aiortc là tham chiếu độc lập, không giả định rằng backend Giáo vụ có sẵn đường truyền. |

- Phân biệt mã lớp `ma_lop_hoc_phan` và ID buổi học. URL điều hướng có thể chứa các ID định danh phù hợp. Bearer token phải đi theo cơ chế hiện có, tránh đưa vào URL, log hoặc fixture. Tách dữ liệu thật khỏi dữ liệu mẫu. Nhãn Demo phải rõ khi room, chat, thanh trạng thái media hoặc kết quả đang được mô phỏng.
- Khi API lỗi hoặc thiếu quyền, hiển thị trạng thái lỗi, không tự thay response thật bằng dữ liệu mẫu. Tách lựa chọn demo khỏi app thật. Tắt, ẩn hoặc ghi rõ các thao tác chưa nối backend ở chế độ thật.
- Thêm đầy đủ trạng thái hiển thị và điều hướng của các frame trong phạm vi. Không tự thêm endpoint, sửa schema, đổi phương thức đăng nhập, kích hoạt dịch vụ bên ngoài hoặc chỉnh trực tiếp file Figma trong đợt frontend này. Ghi các hợp đồng backend còn thiếu dưới dạng đề xuất, không mô tả chúng như đã tồn tại.

## 6. Thứ tự giao và nghiệm thu

| Mốc | Bàn giao và xác minh |
|---|---|
| **1 · Cửa vào đúng vai trò** | Trang Giáo vụ còn chạy. Giảng viên mở từ đúng lớp, sinh viên đi qua màn chuẩn bị. Thử tài khoản demo, lớp chưa mở, lớp sai quyền và nút quay lại. |
| **2 · Lớp học chính** | So sánh ảnh frame ở 1440 × 900 và ít nhất một cỡ desktop hẹp hơn. Thử chuyển 2.5D/FPP, mở và thoát Board Focus, đổi panel, giơ/hạ tay và lỗi WebGL. |
| **3 · Nhóm, cộng tác và trạng thái** | Chạy thiết lập → xem trước → tạo phòng → vào nhóm → mời giảng viên → xác nhận gọi về. Quay lại trạng thái lớp chính. Thử Excel lỗi nếu có bộ đọc, lỗi quyền, mất kết nối và hết phiên. |
| **4 · Kiểm tra hồi quy** | Kiểm tra login/logout, đổi mật khẩu, danh sách lớp, roster, đăng ký, lịch và nhập/xem điểm qua các vai trò phù hợp. So sánh hành vi các trang đã có trước khi bàn giao. |

Chạy các lệnh kiểm thử sẵn có phù hợp và kiểm tra bằng trình duyệt qua app FastAPI. Ở snapshot `56809ef`, lần chạy trước có **128/129 ca đạt**. Ca `test_same_date_without_actual_matching_weekday` đã lỗi trước khi tích hợp do dùng ngày cố định với học kỳ mẫu thay đổi theo ngày chạy. Nếu gặp lại, phân biệt với lỗi mới và giữ việc sửa backend ngoài phạm vi đợt này.

**Bàn giao cuối đợt**

- Nêu các file đã sửa, cách chạy, các màn/luồng đã đi hết và độ phủ theo ID frame.
- Liệt kê rõ tính năng **đã nối thật**, tính năng **demo**, API hoặc asset còn thiếu và khác biệt đã chọn so với Figma.
- Ghi cách kiểm thử, kết quả chạy và các luồng còn chưa kiểm chứng. Đính kèm ảnh đối chiếu các màn chính nếu môi trường hỗ trợ.

## Prompt có thể dán vào Codex

> Cập nhật frontend trong repo capstone hiện tại theo toàn bộ frame Figma tôi gửi và tài liệu Virtual_Classroom_Frontend_Implementation.md. Giữ luồng Giáo vụ đang chạy. Dùng API có sẵn cho dữ liệu thật và ứng dụng chế độ demo có nhãn cho các workflow chưa có backend. Triển khai từ hai cửa vào giảng viên và sinh viên, sau đó lớp chính, chia nhóm, công cụ cộng tác và các trạng thái hệ thống. Đối chiếu từng frame và luồng trên trình duyệt. Bàn giao mã đã sửa, cách chạy, bảng đối chiếu frame và danh sách phần đã nối thật hoặc còn demo. Hãy thực hiện trong repo, thay vì chỉ trả về kế hoạch.
