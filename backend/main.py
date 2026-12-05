
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.notes import router as notes_router

app = FastAPI(
    title="SimpleNotes API",
    description="Backend API for the SimpleNotes application",
    version="1.0.0",
    telemetry={"logs": False},
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(notes_router)


@app.get("/")
def root():
    return {"message": "Welcome to SimpleNotes API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
