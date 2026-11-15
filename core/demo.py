from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from core.config import DB_PATH
from core.database import configure_connection, validate_database
from core.setup_db import initialize

DEMO_DB_PATH = DB_PATH.with_name("virtual_classroom_demo.db")
demo_engine = create_engine(
    f"sqlite:///{DEMO_DB_PATH}", connect_args={"check_same_thread": False}
)
event.listen(demo_engine, "connect", configure_connection)
DemoSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=demo_engine,
    info={"demo": True},
)


def initialize_demo():
    if not DEMO_DB_PATH.exists():
        initialize(DEMO_DB_PATH, demo=True)
    validate_database(DEMO_DB_PATH, demo_engine)


def get_demo_db():
    with DemoSessionLocal() as db:
        yield db
