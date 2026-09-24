# core/test_db.py
from sqlalchemy import create_engine
from config import DATABASE_URL

try:
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    connection = engine.connect()
    print("-> Kết nối SQLite thành công!")
    connection.close()
except Exception as e:
    print(f"-> Lỗi kết nối: {e}")