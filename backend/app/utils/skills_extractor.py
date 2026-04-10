def extract_skills(text):
    skills_db = [
        "python", "java", "c++", "react", "angular", "node",
        "fastapi", "django", "flask",
        "mysql", "postgresql", "mongodb",
        "machine learning", "deep learning", "nlp",
        "html", "css", "javascript",
        "git", "docker", "kubernetes", "aws"
    ]

    found_skills = []

    for skill in skills_db:
        if skill in text:
            found_skills.append(skill)

    return list(set(found_skills))