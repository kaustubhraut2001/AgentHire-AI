"""
Wellfound (AngelList) provider stub.
Real API requires OAuth. This returns mock startup jobs.
"""
import hashlib
from typing import List
from providers.base_provider import BaseJobProvider, NormalizedJob
from utils.logger import app_logger

MOCK_STARTUP_JOBS = [
    {
        "title": "Software Engineer",
        "company": "GrowthStartup",
        "location": "Remote",
        "description": "Join our early-stage startup. React, Python, AWS. Equity compensation.",
        "skills": ["react", "python", "aws", "postgresql"],
        "salary": "$100,000 - $140,000 + equity",
        "url": "https://wellfound.com/jobs/1",
        "id": "wf_001",
    },
    {
        "title": "Lead Backend Engineer",
        "company": "DataDriven",
        "location": "San Francisco, CA",
        "description": "Lead our backend team building data pipelines. Python, Spark, Kafka.",
        "skills": ["python", "spark", "kafka", "postgresql"],
        "salary": "$160,000 - $200,000 + equity",
        "url": "https://wellfound.com/jobs/2",
        "id": "wf_002",
    },
]


class WellfoundProvider(BaseJobProvider):
    def fetch_jobs(self, query: str, location: str = None, limit: int = 50) -> List[NormalizedJob]:
        app_logger.info("Wellfound: using mock data (OAuth required for real API)")
        results = []
        for job in MOCK_STARTUP_JOBS:
            if query.lower() in job["title"].lower() or query.lower() in job["description"].lower():
                results.append(NormalizedJob(
                    title=job["title"],
                    company=job["company"],
                    location=job["location"],
                    description=job["description"],
                    skills=job["skills"],
                    salary=job["salary"],
                    url=job["url"],
                    source="wellfound",
                    external_id=job["id"],
                ))
        return results[:limit]
