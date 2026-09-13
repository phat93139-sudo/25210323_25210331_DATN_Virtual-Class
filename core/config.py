# core/config.py
import os

DB_USER = "admin"
DB_PASSWORD = "admin123@"
DB_SERVER = "DESKTOP-BDLF25F\\SQLTANPHU"  # Lưu ý dùng 2 dấu gạch chéo ngược \\ trong Python
DB_NAME = "Quan_Ly_Giao_Vu"

DATABASE_URL = f"mssql+pyodbc://{DB_USER}:{DB_PASSWORD}@{DB_SERVER}/{DB_NAME}?driver=ODBC+Driver+17+for+SQL+Server"