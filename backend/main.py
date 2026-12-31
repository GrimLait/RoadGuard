import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text

from app.api.auth import router as auth_router
from app.api.user import router as users_router


app = FastAPI(title="RoadGuard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)

DATABASE_URL = os.getenv("DATABASE_URL")


@app.get("/")
def health_check():
    db_status = "disconnected"
    if DATABASE_URL:
        try:
            engine = create_engine(DATABASE_URL)
            with engine.connect() as connections:
                connections.execute(text("SELECT 1"))
                db_status = "connected"
        except Exception as e:
            db_status = f"error: {str(e)}"

    return {
        "status": "ok",
        "message": "RoadGuard Backend is running!",
        "database": db_status
    }
