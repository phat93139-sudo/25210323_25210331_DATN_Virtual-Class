# Quan_Ly_Giao_Vu
Môn học: IE221 - Kỹ thuật Lập trình Python, Đề tài: Quản lý giáo vụ


# Academic Management System (Hệ Thống Quản Lý Giáo Vụ)

![Python Version](https://img.shields.io/badge/python-3.10%2B-blue)
![License](https://img.shields.io/badge/license-MIT-green)

Hệ thống quản lý giáo vụ viết bằng Python, hỗ trợ quản lý thông tin sinh viên, môn học, lớp học, đăng ký học phần và xử lý bảng điểm.

---

## 📌 Tính năng chính

* **Quản lý sinh viên:** Thêm, sửa, xóa, tìm kiếm thông tin sinh viên và hồ sơ học tập.
* **Quản lý môn học & Lớp:** Tạo mới môn học, sắp xếp thời khóa biểu và danh sách lớp.
* **Đăng ký học phần:** Cho phép sinh viên đăng ký/hủy học phần theo học kỳ.
* **Quản lý điểm & Báo cáo:** Nhập điểm, tính GPA/CPA tự động, xuất báo cáo danh sách và bảng điểm.
* **Phân quyền người dùng:** Tách biệt quyền hạn giữa Quản trị viên, Giáo vụ, Giảng viên và Sinh viên.

---

## 📂 Cấu trúc thư mục

```text
academic-management-system/
├── docs/               # Tài liệu thiết kế hệ thống & Database schema
├── src/                # Mã nguồn chính của dự án
│   ├── models/         # Định nghĩa các entity (Student, Course, Grade...)
│   ├── services/       # Logic xử lý nghiệp vụ giáo vụ
│   ├── views/          # Giao diện người dùng (CLI / GUI / Web API)
│   └── utils/          # Các tiện ích hỗ trợ (Validate data, Format text...)
├── tests/              # Unit tests và Integration tests
├── data/               # Dữ liệu lưu trữ cục bộ (JSON, SQLite database)
├── .gitignore          # Cấu hình bỏ qua các file tạm của Python
├── requirements.txt    # Danh sách các thư viện phụ thuộc
└── main.py             # Entry point để chạy chương trình

🚀 Hướng dẫn cài đặt và chạy dự án
1. Yêu cầu hệ thống

    Python >= 3.10

    Git

2. Cài đặt

** B1 Clone repository:**
    git clone [https://github.com/username/academic-management-system.git](https://github.com/username/academic-management-system.git)
    cd academic-management-system

**  B2 Tạo môi trường ảo (Virtual Environment):**
python -m venv venv
venv\Scripts\activate

** B3 Cài đặt các thư viện phụ thuộc:**
pip install -r requirements.txt

3. Khởi chạy ứng dụng
python src/main.py

🧪 Chạy Test
Sử dụng pytest để kiểm thử tự động toàn bộ ứng dụng:
pytest tests/


3. Khởi chạy ứng dụng
Bash

python src/main.py
