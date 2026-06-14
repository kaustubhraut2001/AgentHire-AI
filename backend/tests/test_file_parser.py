from utils.file_parser import parse_resume_sections


def test_parse_skills_section():
    text = """
John Doe
john@example.com

SKILLS
Python, FastAPI, PostgreSQL, Docker, React, AWS

EXPERIENCE
Senior Software Engineer at TechCorp (2020-2023)
- Built scalable APIs using Python and FastAPI
- Managed PostgreSQL databases

EDUCATION
B.S. Computer Science, MIT, 2019
"""
    result = parse_resume_sections(text)
    assert "python" in [s.lower() for s in result["skills"]]
    assert len(result["experience"]) > 0
    assert len(result["education"]) > 0


def test_parse_empty_resume():
    result = parse_resume_sections("")
    assert result["skills"] == []
    assert result["experience"] == []
    assert result["summary"] == ""
