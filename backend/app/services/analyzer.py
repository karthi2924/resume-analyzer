from app.utils.skills_extractor import extract_skills


def analyze_resume(resume_skills, job_description):
    # Extract skills from job description
    job_skills = extract_skills(job_description)

    # Matched skills
    matched_skills = list(set(resume_skills) & set(job_skills))

    # Missing skills
    missing_skills = list(set(job_skills) - set(resume_skills))

    # Simple suggestion
    suggestions = []
    if missing_skills:
        suggestions.append(
            f"Consider adding these skills: {', '.join(missing_skills)}"
        )

    return {
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "suggestions": suggestions
    }