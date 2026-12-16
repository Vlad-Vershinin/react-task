from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .tasks.router import tasks_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(tasks_router)
# api_v1_router.include_router(users_router)

app.include_router(api_v1_router)
