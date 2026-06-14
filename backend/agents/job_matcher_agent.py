import re
from typing import List
from utils.ollama_client import ollama_client
from utils.logger import app_logger


class JobMatcherAgent:
    """
    Calculates a deterministic match score between resume and job description.
    Uses LLM only for the human-readable summary explanation.
    """

    def _extract_skills_from_text(self, text: str) -> List[str]:
        """Simple keyword extractor for skills."""
        SKILL_KEYWORDS = [
            "python", "javascript", "typescript", "java", "go", "rust", "c++", "c#",
            "react", "angular", "vue", "node.js", "nodejs", "fastapi", "django", "flask",
            "spring", "express", "nextjs", "postgresql", "mysql", "mongodb", "redis",
            "elasticsearch", "docker", "kubernetes", "aws", "gcp", "azure", "terraform",
            "ci/cd", "github actions", "jenkins", "graphql", "rest", "grpc",
            "machine learning", "deep learning", "pytorch", "tensorflow", "scikit-learn",
            "pandas", "numpy", "spark", "kafka", "rabbitmq", "linux", "bash",
            "sql", "nosql", "git", "agile", "scrum", "microservices", "devops",
        ]
        lower = text.lower()
        found = []
        for skill in SKILL_KEYWORDS:
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, lower):
                found.append(skill)
        return found

    def _deterministic_score(
        self, resume_skills: List[str], job_skills: List[str]
    ) -> tuple:
        """
        Deterministic scoring: matched_required_skills / total_required_skills * 100
        """
        if not job_skills:
            return 50.0, [], []

        resume_lower = [s.lower() for s in resume_skills]
        job_lower = [s.lower() for s in job_skills]

        matched = [s for s in job_lower if s in resume_lower]
        missing = [s for s in job_lower if s not in resume_lower]

        score = (len(matched) / len(job_lower)) * 100 if job_lower else 0.0
        return round(score, 1), matched, missing

    def match(self, resume_text: str, job_description: str, resume_skills: List[str] = None) -> dict:
        # Extract skills deterministically
        resume_skills_extracted = resume_skills or self._extract_skills_from_text(resume_text)
        job_skills = self._extract_skills_from_text(job_description)

        score, matched, missing = self._deterministic_score(resume_skills_extracted, job_skills)

        # LLM explains the match
        system = "You are a career coach. Provide a concise, honest match summary. No hallucination."
        prompt = f"""A candidate's resume was matched against a job description.
Match score: {score}/100
Matched skills: {matched}
Missing skills: {missing}

Job description excerpt:
{job_description[:1500]}

Write a 2-3 sentence professional summary explaining this match score and what the candidate should do to improve their chances. Be honest and specific."""

        try:
            summary = ollama_client.generate(prompt=prompt, system=system)
        except Exception as e:
            app_logger.warning(f"LLM summary generation failed: {e}")
            summary = f"Match score: {score}/100. Matched {len(matched)} of {len(job_skills)} required skills."

        return {
            "match_score": score,
            "matched_skills": matched,
            "missing_skills": missing,
            "summary": summary,
        }
