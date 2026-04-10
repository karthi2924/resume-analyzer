from app.utils.text_cleaner import clean_text
from app.utils.skills_extractor import extract_skills


def process_resume(text):
    cleaned_text = clean_text(text)
    skills = extract_skills(cleaned_text)

    return {
        "cleaned_text": cleaned_text,
        "skills": skills
    }