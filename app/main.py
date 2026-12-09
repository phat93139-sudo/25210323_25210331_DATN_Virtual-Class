from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

from api import auth, dangky, diem, giangvien, hocky, lichhoc, lop, monhoc, sinhvien, avatar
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
        avatar.router,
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
