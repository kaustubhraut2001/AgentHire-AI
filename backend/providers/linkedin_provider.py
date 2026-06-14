"""
LinkedIn provider - scraping is against ToS, so this is a stub
that returns mock data. Replace with a licensed data API.
"""
import hashlib
from typing import List
from providers.base_provider import BaseJobProvider, NormalizedJob
from utils.logger import app_logger

MOCK_JOBS = [
    {
        "title": "Senior Software Engineer",
        "company": "TechCorp",
        "location": "Remote",
        "description": "We are looking for a Senior Software Engineer with Python, FastAPI, PostgreSQL experience.",
        "skills": ["python", "fastapi", "postgresql", "docker"],
        "salary": "$140,000 - $180,000",
        "url": "https://linkedin.com/jobs/view/1",
        "id": "li_001",
    },
    {
        "title": "Full Stack Developer",
        "company": "StartupXYZ",
        "location": "New York, NY",
        "description": "Looking for a Full Stack Developer with React, Node.js, and AWS skills.",
        "skills": ["react", "nodejs", "aws", "typescript"],
        "salary": "$120,000 - $160,000",
        "url": "https://linkedin.com/jobs/view/2",
        "id": "li_002",
    },
    {
        "title": "Backend Engineer",
        "company": "FinTech Inc",
        "location": "San Francisco, CA",
        "description": "Backend Engineer needed for our payments platform. Python, Kafka, Redis.",
        "skills": ["python", "kafka", "redis", "microservices"],
        "salary": "$150,000 - $200,000",
        "url": "https://linkedin.com/jobs/view/3",
        "id": "li_003",
    },
    {
        "title": "DevOps Engineer",
        "company": "CloudSystems",
        "location": "Remote",
        "description": "DevOps Engineer with Kubernetes, Terraform, and CI/CD experience.",
        "skills": ["kubernetes", "terraform", "docker", "aws", "ci/cd"],
        "salary": "$130,000 - $170,000",
        "url": "https://linkedin.com/jobs/view/4",
        "id": "li_004",
    },
    {
        "title": "Machine Learning Engineer",
        "company": "AI Labs",
        "location": "Remote",
        "description": "ML Engineer for our recommendation systems. PyTorch, Python, Spark.",
        "skills": ["python", "pytorch", "machine learning", "spark", "pandas"],
        "salary": "$160,000 - $220,000",
        "url": "https://linkedin.com/jobs/view/5",
        "id": "li_005",
    },
]


class LinkedInProvider(BaseJobProvider):
    def fetch_jobs(self, query: str, location: str = None, limit: int = 50) -> List[NormalizedJob]:
        app_logger.info("LinkedIn: using mock data (real scraping violates ToS)")
        results = []
        for job in MOCK_JOBS:
            if query.lower() in job["title"].lower() or query.lower() in job["description"].lower():
                if location and location.lower() not in job["location"].lower() and "remote" not in job["location"].lower():
                    continue
                results.append(NormalizedJob(
                    title=job["title"],
                    company=job["company"],
                    location=job["location"],
                    description=job["description"],
                    skills=job["skills"],
                    salary=job["salary"],
                    url=job["url"],
                    source="linkedin",
                    external_id=job["id"],
                ))
        return results[:limit]
