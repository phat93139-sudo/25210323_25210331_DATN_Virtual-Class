from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

from core.config import DATABASE_URL, DB_PATH

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
EXPECTED_TRIGGERS = 44


@event.listens_for(engine, "connect")
def configure_connection(connection, _record):
    cursor = connection.cursor()
    try:
        cursor.execute("PRAGMA foreign_keys = ON")
        cursor.execute("PRAGMA recursive_triggers = ON")
        cursor.execute("PRAGMA busy_timeout = 5000")
    finally:
        cursor.close()


def validate_database(db_path=DB_PATH, db_engine=engine):
    if not db_path.is_file() or db_path.stat().st_size == 0:
        raise RuntimeError(
            "Database chưa khởi tạo. Chạy python -m core.setup_db --demo hoặc --migrate."
        )
    with db_engine.connect() as connection:
        tables = {
            row[0]
            for row in connection.exec_driver_sql(
                "SELECT name FROM sqlite_master WHERE type='table'"
            )
        }
        expected = {
            "BUOI_HOC_TRUC_TUYEN",
            "THAM_GIA_BUOI",
            "AVATAR",
            "PHONG_NHOM",
            "THANH_VIEN_NHOM",
            "TIN_NHAN",
            "NGUOI_DUNG",
            "SINH_VIEN",
            "GIAO_VIEN",
            "MON_HOC",
            "HOC_KY",
            "LOP_HOC_PHAN",
            "LICH_HOC",
            "DANG_KY",
            "DIEM",
        }
        triggers = connection.exec_driver_sql(
            "SELECT count(*) FROM sqlite_master WHERE type='trigger'"
        ).scalar_one()
        if tables != expected or triggers != EXPECTED_TRIGGERS:
            raise RuntimeError(
                "Schema database không khớp bản 15 bảng / 44 trigger. "
                "Tạo lại database bằng python -m core.setup_db."
            )


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
