from fastapi import FastAPI
from app.api.routes import resume

app = FastAPI(title="Resume Analyzer API")

app.include_router(resume.router, prefix="/api/resume")

@app.get("/")
def home():
    return {"message": "Resume Analyzer is running"}

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)