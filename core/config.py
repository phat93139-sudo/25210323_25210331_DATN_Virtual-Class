# core/config.py
import os
from pathlib import Path

# Tạo đường dẫn trỏ trực tiếp tới file Quan_Ly_Giao_Vu.db ở thư mục gốc dự án
BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "Quan_Ly_Giao_Vu.db"

DATABASE_URL = f"sqlite:///{DB_PATH}"