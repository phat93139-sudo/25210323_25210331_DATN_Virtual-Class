import sys
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

from api import auth, dangky, diem, giangvien, hocky, lichhoc, lop, monhoc, sinhvien
from api.taikhoan import router as taikhoan_router
from core.config import BASE_DIR as PROJECT_DIR
from core.database import get_db, validate_database
from core.demo import demo_engine, get_demo_db, initialize_demo


@asynccontextmanager
async def lifespan(_app: FastAPI):
    validate_database()
    initialize_demo()
    try:
        yield
    finally:
        demo_engine.dispose()


app = FastAPI(title="Quản lý giáo vụ", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5500", "http://127.0.0.1:5500"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

demo_app = FastAPI(title="Quản lý giáo vụ - Demo")
demo_app.dependency_overrides[get_db] = get_demo_db

for application in (app, demo_app):
    for router in (
        sinhvien.router,
        giangvien.router,
        auth.router,
        monhoc.router,
        lop.router,
        hocky.router,
        lichhoc.router,
        dangky.router,
        diem.router,
        taikhoan_router,
    ):
        application.include_router(router)
    application.mount(
        "/frontend",
        StaticFiles(directory=PROJECT_DIR / "frontend", html=True),
        name="frontend",
    )

app.mount("/demo", demo_app)


@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse("/frontend/login.html")


# Thêm thư mục gốc vào sys.path để Python nhận diện package 'src'
BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))

from src.services.academic_service import AcademicService
from src.services.auth_service import AuthService


class AcademicManagementCLI:
    """Giao diện dòng lệnh chính điều hướng các chức năng giáo vụ."""

    def __init__(self):
        self.auth_service = AuthService()
        self.academic_service = AcademicService()
        self.current_user = None

    def display_banner(self):
        print("=" * 50)
        print("    HỆ THỐNG QUẢN LÝ GIÁO VỤ (ACADEMIC SYSTEM)   ")
        print("=" * 50)

    def login_menu(self):
        print("\n--- ĐĂNG NHẬP HỆ THỐNG ---")
        username = input("Tên đăng nhập: ").strip()
        password = input("Mật khẩu: ").strip()

        user = self.auth_service.login(username, password)
        if user:
            self.current_user = user
            print(
                f"\n[+] Đăng nhập thành công! Chào mừng {user['name']} ({user['role']})."
            )
            return True
        else:
            print("\n[-] Sai tên đăng nhập hoặc mật khẩu!")
            return False

    def main_menu(self):
        while True:
            print("\n--- DANH MỤC CHỨC NĂNG ---")
            print("1. Quản lý sinh viên")
            print("2. Quản lý môn học / lớp học")
            print("3. Đăng ký học phần")
            print("4. Quản lý / Nhập điểm")
            print("5. Đăng xuất")
            print("0. Thoát chương trình")

            choice = input("\nNhập lựa chọn của bạn (0-5): ").strip()

            if choice == "1":
                self.academic_service.manage_students()
            elif choice == "2":
                self.academic_service.manage_courses()
            elif choice == "3":
                self.academic_service.register_courses()
            elif choice == "4":
                self.academic_service.manage_grades()
            elif choice == "5":
                print("\n[!] Đã đăng xuất.")
                self.current_user = None
                break
            elif choice == "0":
                print("\n[!] Cảm ơn bạn đã sử dụng hệ thống. Tạm biệt!")
                sys.exit(0)
            else:
                print("\n[-] Lựa chọn không hợp lệ, vui lòng thử lại.")

    def run(self):
        self.display_banner()
        while True:
            if not self.current_user:
                print("\n1. Đăng nhập")
                print("0. Thoát")
                cmd = input("Chọn chức năng: ").strip()
                if cmd == "1":
                    if self.login_menu():
                        self.main_menu()
                elif cmd == "0":
                    print("\n[!] Tạm biệt!")
                    break
                else:
                    print("\n[-] Lựa chọn không hợp lệ.")


if __name__ == "__main__":
    app = AcademicManagementCLI()
    app.run()
