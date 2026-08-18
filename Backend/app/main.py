from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.routers import tutor, transcribe
from app.config import settings
import os

app = FastAPI(
    title="SpeakSaathi API",
    description="Backend API for the SpeakSaathi Hinglish-English speaking tutor app.",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tutor.router)
app.include_router(transcribe.router)

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

# Resolve absolute path to Frontend directory (sibling of Backend)
frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "Frontend"))

if os.path.exists(frontend_path):
    # Route for the main UI root
    @app.get("/")
    def read_root():
        index_file = os.path.join(frontend_path, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return {"message": "Frontend index.html not found"}

    # Mount static assets
    app.mount("/", StaticFiles(directory=frontend_path), name="frontend")
else:
    print(f"Warning: Frontend directory not found at {frontend_path}")
