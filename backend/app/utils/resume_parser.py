"""
CareerOS — Resume Parser Utility
Extracts structured data from resume files (PDF/DOCX).
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any


# Common skills database for extraction
KNOWN_SKILLS = {
    "python", "javascript", "typescript", "react", "angular", "vue", "node.js",
    "next.js", "express", "django", "flask", "fastapi", "java", "c++", "c#",
    "go", "rust", "swift", "kotlin", "ruby", "php", "sql", "postgresql",
    "mysql", "mongodb", "redis", "elasticsearch", "docker", "kubernetes",
    "aws", "azure", "gcp", "terraform", "jenkins", "git", "github",
    "linux", "nginx", "graphql", "rest", "html", "css", "sass", "webpack",
    "figma", "sketch", "adobe xd", "ui/ux", "machine learning", "deep learning",
    "tensorflow", "pytorch", "pandas", "numpy", "scikit-learn", "nlp",
    "computer vision", "data science", "data engineering", "spark", "hadoop",
    "kafka", "rabbitmq", "celery", "agile", "scrum", "jira", "confluence",
    "ci/cd", "devops", "microservices", "system design", "dsa",
    "data structures", "algorithms", "oop", "design patterns",
    "redux", "tailwind", "bootstrap", "material ui", "storybook",
}

SKILL_CATEGORIES = {
    "Frontend": {"react", "angular", "vue", "next.js", "javascript", "typescript", "html", "css", "sass", "redux", "tailwind", "bootstrap", "material ui", "webpack", "storybook"},
    "Backend": {"python", "node.js", "express", "django", "flask", "fastapi", "java", "go", "rust", "ruby", "php", "c++", "c#", "kotlin", "swift"},
    "Database": {"sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch"},
    "DevOps": {"docker", "kubernetes", "aws", "azure", "gcp", "terraform", "jenkins", "ci/cd", "devops", "linux", "nginx"},
    "Data/ML": {"machine learning", "deep learning", "tensorflow", "pytorch", "pandas", "numpy", "scikit-learn", "nlp", "computer vision", "data science", "spark", "hadoop"},
    "Tools": {"git", "github", "jira", "confluence", "figma", "sketch", "adobe xd", "graphql", "rest", "agile", "scrum", "kafka", "rabbitmq", "celery"},
}


def parse_resume_file(file_path: str) -> dict[str, Any]:
    """Parse a resume file and extract structured data."""
    path = Path(file_path)

    if path.suffix.lower() == ".pdf":
        text = _extract_pdf_text(path)
    elif path.suffix.lower() == ".docx":
        text = _extract_docx_text(path)
    else:
        raise ValueError(f"Unsupported file type: {path.suffix}")

    skills = _extract_skills(text)
    experience = _extract_experience(text)
    education = _extract_education(text)
    summary = _extract_summary(text)
    section_scores = _compute_section_scores(text, skills, experience, education)
    ats_score = _compute_ats_score(section_scores)
    improvements = _generate_improvements(section_scores, skills)

    return {
        "skills": skills,
        "experience": experience,
        "education": education,
        "summary": summary,
        "section_scores": section_scores,
        "ats_score": ats_score,
        "improvements": improvements,
    }


def _extract_pdf_text(path: Path) -> str:
    try:
        from PyPDF2 import PdfReader
        reader = PdfReader(str(path))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text
    except Exception:
        return ""


def _extract_docx_text(path: Path) -> str:
    try:
        from docx import Document
        doc = Document(str(path))
        return "\n".join(para.text for para in doc.paragraphs)
    except Exception:
        return ""


def _extract_skills(text: str) -> list[dict[str, Any]]:
    text_lower = text.lower()
    found_skills = []

    for skill in KNOWN_SKILLS:
        if skill in text_lower:
            # Estimate proficiency based on frequency and context
            count = text_lower.count(skill)
            proficiency = min(60 + count * 10, 95)

            # Determine category
            category = "Other"
            for cat, cat_skills in SKILL_CATEGORIES.items():
                if skill in cat_skills:
                    category = cat
                    break

            found_skills.append({
                "name": skill.title() if len(skill) > 3 else skill.upper(),
                "proficiency": proficiency,
                "category": category,
            })

    # Sort by proficiency descending
    found_skills.sort(key=lambda s: s["proficiency"], reverse=True)
    return found_skills


def _extract_experience(text: str) -> list[dict[str, str]]:
    entries = []
    # Look for patterns like "Company Name | Role | Duration"
    lines = text.split("\n")
    date_pattern = re.compile(r'(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s*\d{4}', re.IGNORECASE)

    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if date_pattern.search(line) and len(line) > 10:
            entry = {"role": line, "company": "", "duration": "", "location": ""}

            # Try to extract date range
            dates = date_pattern.findall(line)
            if dates:
                entry["duration"] = " – ".join(dates[:2]) if len(dates) >= 2 else dates[0]

            # Look at surrounding lines for company info
            if i + 1 < len(lines) and lines[i + 1].strip():
                entry["company"] = lines[i + 1].strip()

            entries.append(entry)
        i += 1

    return entries[:5]  # Limit to 5 most recent


def _extract_education(text: str) -> list[dict[str, str]]:
    entries = []
    edu_keywords = ["university", "college", "institute", "school", "b.tech", "m.tech",
                     "bachelor", "master", "bsc", "msc", "mba", "phd", "engineering"]

    lines = text.split("\n")
    for i, line in enumerate(lines):
        line_lower = line.lower().strip()
        if any(kw in line_lower for kw in edu_keywords) and len(line.strip()) > 5:
            entry = {"institution": line.strip(), "degree": "", "year": "", "gpa": ""}

            # Look at surrounding lines for degree info
            if i + 1 < len(lines):
                entry["degree"] = lines[i + 1].strip()

            # Find year
            year_match = re.search(r'20\d{2}', line)
            if year_match:
                entry["year"] = year_match.group()

            entries.append(entry)

    return entries[:3]


def _extract_summary(text: str) -> str:
    lines = text.split("\n")
    summary_keywords = ["summary", "objective", "about", "profile"]

    for i, line in enumerate(lines):
        if any(kw in line.lower() for kw in summary_keywords):
            # Collect next few lines as summary
            summary_lines = []
            for j in range(i + 1, min(i + 5, len(lines))):
                if lines[j].strip():
                    summary_lines.append(lines[j].strip())
            if summary_lines:
                return " ".join(summary_lines)

    # Fallback: use first non-empty paragraph
    for line in lines:
        if len(line.strip()) > 50:
            return line.strip()[:300]

    return "Professional with relevant industry experience."


def _compute_section_scores(text: str, skills: list, experience: list, education: list) -> list[dict[str, Any]]:
    sections = []

    # Contact Info
    has_email = bool(re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', text))
    has_phone = bool(re.search(r'[\+]?[\d\s\-\(\)]{10,}', text))
    contact_score = (50 if has_email else 0) + (50 if has_phone else 0)
    sections.append({"name": "Contact Info", "score": contact_score, "status": "complete" if contact_score == 100 else "warning"})

    # Professional Summary
    summary_keywords = ["summary", "objective", "about", "profile"]
    has_summary = any(kw in text.lower() for kw in summary_keywords)
    summary_score = 85 if has_summary else 40
    sections.append({"name": "Professional Summary", "score": summary_score, "status": "good" if summary_score >= 70 else "warning"})

    # Work Experience
    exp_score = min(len(experience) * 40, 95) if experience else 30
    sections.append({"name": "Work Experience", "score": exp_score, "status": "good" if exp_score >= 70 else "warning"})

    # Skills
    skill_score = min(len(skills) * 12, 95) if skills else 20
    sections.append({"name": "Skills Section", "score": skill_score, "status": "good" if skill_score >= 70 else "warning"})

    # Education
    edu_score = 95 if education else 40
    sections.append({"name": "Education", "score": edu_score, "status": "good" if edu_score >= 70 else "warning"})

    # Projects
    has_projects = any(kw in text.lower() for kw in ["project", "portfolio", "github", "built", "developed"])
    project_score = 75 if has_projects else 30
    sections.append({"name": "Projects", "score": project_score, "status": "good" if project_score >= 70 else "warning"})

    return sections


def _compute_ats_score(section_scores: list[dict]) -> float:
    if not section_scores:
        return 0
    weights = {"Contact Info": 0.1, "Professional Summary": 0.15, "Work Experience": 0.30,
               "Skills Section": 0.25, "Education": 0.10, "Projects": 0.10}
    total = sum(s["score"] * weights.get(s["name"], 0.1) for s in section_scores)
    return round(total, 1)


def _generate_improvements(section_scores: list[dict], skills: list) -> list[dict[str, str]]:
    improvements = []

    for section in section_scores:
        if section["score"] < 70:
            if section["name"] == "Professional Summary":
                improvements.append({
                    "impact": "High",
                    "suggestion": "Add a targeted professional summary with role-specific keywords",
                    "category": "Content",
                })
            elif section["name"] == "Work Experience":
                improvements.append({
                    "impact": "High",
                    "suggestion": 'Add quantified achievements to work experience (e.g., "Improved load time by 40%")',
                    "category": "Content",
                })
            elif section["name"] == "Skills Section":
                improvements.append({
                    "impact": "High",
                    "suggestion": "Include a dedicated Technical Skills section with proficiency levels",
                    "category": "Structure",
                })
            elif section["name"] == "Projects":
                improvements.append({
                    "impact": "Medium",
                    "suggestion": "Add 2-3 recent projects showcasing your strongest skills",
                    "category": "Content",
                })

    if len(skills) < 5:
        improvements.append({
            "impact": "Medium",
            "suggestion": "Expand your skills section with industry-relevant keywords",
            "category": "Keywords",
        })

    improvements.append({
        "impact": "Low",
        "suggestion": "Use consistent date formatting and bullet points across all sections",
        "category": "Formatting",
    })

    return improvements
