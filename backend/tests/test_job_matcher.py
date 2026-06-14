import pytest
from agents.job_matcher_agent import JobMatcherAgent


def test_deterministic_score_full_match():
    agent = JobMatcherAgent()
    resume_skills = ["python", "fastapi", "postgresql", "docker"]
    job_skills = ["python", "fastapi", "docker"]
    score, matched, missing = agent._deterministic_score(resume_skills, job_skills)
    assert score == 100.0
    assert set(matched) == {"python", "fastapi", "docker"}
    assert missing == []


def test_deterministic_score_partial_match():
    agent = JobMatcherAgent()
    resume_skills = ["python", "fastapi"]
    job_skills = ["python", "fastapi", "kubernetes", "aws"]
    score, matched, missing = agent._deterministic_score(resume_skills, job_skills)
    assert score == 50.0
    assert set(matched) == {"python", "fastapi"}
    assert set(missing) == {"kubernetes", "aws"}


def test_deterministic_score_no_match():
    agent = JobMatcherAgent()
    resume_skills = ["java", "spring"]
    job_skills = ["python", "fastapi", "docker"]
    score, matched, missing = agent._deterministic_score(resume_skills, job_skills)
    assert score == 0.0
    assert matched == []
    assert set(missing) == {"python", "fastapi", "docker"}


def test_empty_job_skills_returns_50():
    agent = JobMatcherAgent()
    score, matched, missing = agent._deterministic_score(["python"], [])
    assert score == 50.0


def test_skill_extraction():
    agent = JobMatcherAgent()
    text = "We need Python developers with experience in React and Docker"
    skills = agent._extract_skills_from_text(text)
    assert "python" in skills
    assert "react" in skills
    assert "docker" in skills
