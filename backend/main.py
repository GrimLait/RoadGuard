from fastapi import FastAPI

app = FastAPI(title="RoadGuard API")

@app.get("/")
def health_check():
    return {"status": "ok", "message": "RoadGuard Backend is running!"}
