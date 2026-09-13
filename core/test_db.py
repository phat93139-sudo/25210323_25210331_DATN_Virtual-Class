from sqlalchemy import create_engine

DATABASE_URL = "mssql+pyodbc://admin:admin123%40@DESKTOP-BDLF25F\\SQLTANPHU/Quan_Ly_Giao_Vu?driver=ODBC+Driver+17+for+SQL+Server"

try:
    engine = create_engine(DATABASE_URL)
    connection = engine.connect()
    print("-> Kết nối SQL Server thành công!")
    connection.close()
except Exception as e:
    print(f"-> Lỗi kết nối: {e}")