# Lệnh Git thường dùng

## 1. Kiểm tra trước khi thao tác
`git rev-parse --show-toplevel` | Xem đường dẫn thư mục gốc của repo. 
`git status --short --branch` | Xem nhánh hiện tại và những file thay đổi. 
`git diff` | Xem phần thay đổi chưa stage.
`git diff --staged` | Xem nội dung đã stage, sẽ vào commit tiếp theo.
`git log --oneline -10` | Xem 10 commit gần nhất. 
`git remote -v` | Xem địa chỉ repo từ xa. 
`git ls-files -- "*3D-assets*"` | Tìm đường dẫn chính xác của file đang được Git theo dõi.

Trong `git status --short`, `??` là file chưa được theo dõi và `R` là file được nhận diện là đã đổi tên hoặc di chuyển. 
**Stage** là chọn những thay đổi sẽ được đưa vào commit.

## 2. Stage, commit và push

```powershell
git add -- "docs/3D-assets-implementation.md"
git diff --staged --name-status
git commit -m "Update 3D assets documentation"
git push
```

`git commit` lưu thay đổi trên máy. `git push` đưa commit lên remote. 
Với nhánh mới chưa có nhánh theo dõi, ví dụ `virtual-class-assets`, lần đầu dùng `git push -u origin virtual-class-assets`.

## 3. Di chuyển và đổi tên file

Chọn **một** lệnh phù hợp. `git mv` tự stage thay đổi đối với file đang được Git theo dõi.

Chuyển vào `docs/`, giữ tên | `git mv -- "assets/3d/3D-assets-implementation.md" "docs/"
Đổi tên ngay trong `docs/` | `git mv -- "docs/3D-assets-implementation.md" "docs/3d-assets-guide.md"` 
Vừa chuyển vừa đổi tên | `git mv -- "assets/3d/3D-assets-implementation.md" "docs/3d-assets-guide.md"`
Chuyển khi `docs/` đã có file trùng tên | `git mv -- "assets/3d/3D-assets-implementation.md" "docs/3D-assets-implementation-v2.md"` 

- **`bad source`**. Dùng `git ls-files -- "*3D-assets*"` để kiểm tra tên đầy đủ, đuôi `.md` và thư mục nguồn. Nếu file hiện `??`, dùng `Move-Item -LiteralPath "đường-dẫn-nguồn" -Destination "đường-dẫn-đích"`, rồi `git add -- "đường-dẫn-đích"` nếu muốn theo dõi file ở vị trí mới.
- **`outside repository`**. Dùng đường dẫn tương đối `docs/`. Trên Windows, `/docs` trỏ về thư mục ở gốc ổ đĩa hiện tại.
- **File trùng tên ở hai thư mục**. Ghi đủ đường dẫn nguồn để chọn đúng file. Nếu đưa cả hai vào cùng thư mục, dùng hai tên khác nhau.

## 4. Sửa commit gần nhất

```powershell
git diff --staged --name-status
git commit --amend --no-edit
```

Dùng `git commit --amend -m "Move 3D assets documentation to docs"` nếu muốn đổi message luôn. Amend tạo mã commit mới.

Chỉ có trên máy | Push bình thường với `git push`. 
Đã push lên nhánh riêng bạn đang làm | Dùng `git push --force-with-lease` nếu bạn chủ đích thay commit trên remote. 
Đã push lên nhánh dùng chung như `main` | Tạo commit mới để giữ lịch sử chung. 

## 5. Clone, làm việc với nhánh và đồng bộ

Tải repo về máy | `git clone https://github.com/OWNER/REPO.git`
Xem các nhánh local | `git branch` 
Tạo và chuyển sang nhánh mới | `git switch -c virtual-class-assets` 
Chuyển sang nhánh `main` | `git switch main` 
Tải thông tin và commit mới từ remote | `git fetch origin`
Cập nhật nhánh hiện tại nếu có thể tiến thẳng | `git pull --ff-only` 
Xem commit mới trên remote sau khi fetch | `git log --oneline HEAD..origin/main`
Gộp nhánh tính năng vào nhánh đang đứng | `git merge virtual-class-assets`

`git fetch` giữ nguyên file đang làm. `git pull --ff-only` cập nhật nhánh đang đứng và dừng nếu lịch sử đã tách nhánh. Kiểm tra `git status` trước khi đổi nhánh hoặc đồng bộ.

Nếu merge bị conflict, chạy `git status` để xem các file liên quan, sửa phần xung đột trong từng file, stage bằng `git add -- "đường-dẫn-file"`, rồi chạy `git commit`. Nếu muốn dừng một merge đang xung đột, dùng `git merge --abort`.

## 6. Hoàn tác và cất tạm thay đổi

Bỏ một file khỏi stage | `git restore --staged -- "docs/3D-assets-implementation.md"` | Vẫn giữ nội dung đang sửa. |
Bỏ phần sửa chưa stage của một file | `git restore -- "docs/3D-assets-implementation.md"` | Khôi phục file theo bản trong stage. Phần sửa chưa stage của file sẽ mất. |
Đảo thay đổi của một commit đã chia sẻ | `git revert COMMIT_HASH` | Tạo commit mới để đảo thay đổi của commit đó. |
Cất tạm cả file mới chưa được theo dõi | `git stash push -u -m "WIP 3D assets"` | Cất thay đổi và file mới chưa bị ignore. |
Xem các bản đã cất | `git stash list` | Liệt kê các stash. |
Lấy lại bản cất gần nhất | `git stash pop` | Áp dụng bản cất vào nhánh hiện tại. Có thể cần xử lý conflict. |

## 7. Xem file tại một commit cụ thể

Đoạn sau minh họa cách tìm model 3D và đọc mã nguồn tại commit `b7db031` trong repo `my-office`. 
Chạy khi đang đứng trong repo đó và commit đã có trên máy. Dùng `git log --oneline` để tra mã commit khác.

```powershell
git show --name-status b7db031
git ls-tree -r --name-only b7db031 | Select-String '\.(glb|gltf|fbx|obj|blend)$'
git show "b7db031:src/office/people/chibi-rig.js"
```

`git show --name-status` liệt kê file **thay đổi trong commit**. `git ls-tree -r --name-only` 
liệt kê **toàn bộ file tại commit**, kể cả các file được giữ nguyên từ commit trước.

## Git Commit Convention

### 1. Commit Message Structure

Mỗi commit message phải tuân theo cấu trúc sau:

```text
<type>(<scope>): <description>

[optional body]

[optional footer]
```

| Component | Description | Example |
| :--- | :--- | :--- |
| `type` | Loại thay đổi được thực hiện | `feat` |
| `scope` | Phân hệ hoặc thành phần bị tác động (không bắt buộc) | `frontend` |
| `description` | Mô tả ngắn gọn nội dung thay đổi | `implement login page` |
| `body` | Giải thích chi tiết nội dung và lý do thay đổi (không bắt buộc) | `Integrate authentication API` |
| `footer` | Tham chiếu Issue, Breaking Change hoặc thông tin bổ sung (không bắt buộc) | `Closes #12` |

### 2. Commit Types

Các loại commit được thống nhất sử dụng trong dự án:

| Type | Description | Example |
| :--- | :--- | :--- |
| `feat` | Phát triển tính năng mới | `feat(portal): add login page` |
| `fix` | Sửa lỗi trong hệ thống | `fix(webrtc): resolve audio connection issue` |
| `docs` | Bổ sung hoặc cập nhật tài liệu | `docs: update README` |
| `style` | Điều chỉnh định dạng mã nguồn, không thay đổi logic | `style: format Python files` |
| `refactor` | Tái cấu trúc mã nguồn, không bổ sung tính năng hoặc sửa lỗi | `refactor(backend): simplify API handlers` |
| `test` | Bổ sung hoặc cập nhật kiểm thử | `test(api): add authentication tests` |
| `build` | Thay đổi hệ thống build hoặc dependencies | `build: update dependencies` |
| `revert` | Hoàn tác thay đổi trước đó | `revert: remove unused feature` |

### 3. Project Scopes

| Scope | Description |
| :--- | :--- |
| `frontend` | Giao diện người dùng (User Interface) |
| `backend` | Xử lý nghiệp vụ phía máy chủ |
| `portal` | Cổng quản lý lớp học |
| `api` | REST API và tích hợp giữa Frontend và Backend |
| `database` | Database Schema, Queries, Triggers và Migrations |
| `auth` | Đăng nhập, xác thực và phân quyền người dùng |
| `webrtc` | Hệ thống giao tiếp Audio/Video thời gian thực |
| `signaling` | WebRTC Signaling Server |
| `whiteboard` | Bảng trắng tương tác và đồng bộ thời gian thực |
| `3d` | Môi trường lớp học 3D và Three.js Rendering |
| `avatar` | Mô hình nhân vật và Animation |
| `chat` | Hệ thống nhắn tin thời gian thực |
| `config` | Cấu hình hệ thống và môi trường phát triển |
| `deps` | Thư viện và Dependencies |

### 5. Commit Message Examples

```text
feat(portal): implement classroom management interface
fix(database): correct classroom foreign key constraints
perf(webrtc): reduce media streaming latency
docs: update project architecture documentation
```
