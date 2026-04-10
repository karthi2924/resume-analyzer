from fastapi import APIRouter, UploadFile, File
from app.services.nlp_processor import process_resume
from fastapi import Form
from app.services.ml_model import calculate_similarity
from app.utils.text_cleaner import clean_text
from app.services.analyzer import analyze_resume
import os
from app.services.file_parser import (
    extract_text_from_pdf,
    extract_text_from_docx
)

router = APIRouter()

UPLOAD_DIR = "uploads"

if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: str = Form(...)
):
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    # Extract text
    if file.filename.endswith(".pdf"):
        text = extract_text_from_pdf(file_path)
    elif file.filename.endswith(".docx"):
        text = extract_text_from_docx(file_path)
    else:
        return {"error": "Unsupported file format"}

    # NLP processing
    nlp_result = process_resume(text)

    # ML score
    score = calculate_similarity(
        nlp_result["cleaned_text"],
        job_description
    )
    cleaned_job_desc = clean_text(job_description)
    # 🔥 Smart analysis
    analysis = analyze_resume(
        nlp_result["skills"],
        cleaned_job_desc
    )

    return {
    "message": "Analysis complete",
    "filename": file.filename,
    "score": score,
    "skills": nlp_result["skills"],
    "matched_skills": analysis["matched_skills"],
    "missing_skills": analysis["missing_skills"],
    "suggestions": analysis["suggestions"]
}