from core.database import engine, validate_database


def main():
    validate_database()
    with engine.connect() as connection:
        assert not connection.exec_driver_sql("PRAGMA foreign_key_check").fetchall()
        assert connection.exec_driver_sql("PRAGMA integrity_check").scalar_one() == "ok"
        for name in ("foreign_keys", "recursive_triggers"):
            assert connection.exec_driver_sql(f"PRAGMA {name}").scalar_one() == 1
    print("Database 15 bảng / 44 trigger: kết nối và toàn vẹn hợp lệ.")


if __name__ == "__main__":
    main()
