import os
from fastapi import FastAPI
from sqlalchemy import create_engine, text

from app.api.auth import router as auth_router


app = FastAPI(title="RoadGuard API")

app.include_router(auth_router)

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
