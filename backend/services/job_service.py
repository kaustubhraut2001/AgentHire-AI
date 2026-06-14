from typing import List, Optional
from sqlalchemy.orm import Session
from models.job import Job
from models.user import User
from repositories.job_repository import JobRepository
from agents.job_matcher_agent import JobMatcherAgent
from providers.linkedin_provider import LinkedInProvider
from providers.greenhouse_provider import GreenhouseProvider
from providers.lever_provider import LeverProvider
from providers.wellfound_provider import WellfoundProvider
from utils.logger import app_logger


class JobService:
    def __init__(self, db: Session):
        self.repo = JobRepository(db)
        self.matcher = JobMatcherAgent()
        self.providers = [
            LinkedInProvider(),
            GreenhouseProvider(),
            LeverProvider(),
            WellfoundProvider(),
        ]

    def fetch_and_store_jobs(self, query: str, location: str = None, limit_per_provider: int = 20) -> int:
        """Fetch from all providers, deduplicate, store new jobs."""
        stored = 0
        for provider in self.providers:
            try:
                jobs = provider._safe_fetch(query, location, limit_per_provider)
                for job_data in jobs:
                    # Check duplicate
                    existing = self.repo.get_by_external_id(job_data.external_id, job_data.source)
                    if existing:
                        continue
                    job = Job(**job_data.to_dict())
                    self.repo.create(job)
                    stored += 1
            except Exception as e:
                app_logger.error(f"Provider {provider.__class__.__name__} error: {e}")
        app_logger.info(f"Stored {stored} new jobs for query: {query}")
        return stored

    def search_jobs(self, query: str = None, location: str = None,
                    skills: List[str] = None, source: str = None,
                    page: int = 1, page_size: int = 20) -> dict:
        skip = (page - 1) * page_size
        jobs = self.repo.search(query, location, skills, source, skip, page_size)
        total = self.repo.count_search(query, location, source)
        return {
            "jobs": jobs,
            "total": total,
            "page": page,
            "page_size": page_size,
            "pages": (total + page_size - 1) // page_size,
        }

    def get_job(self, job_id: str) -> Optional[Job]:
        return self.repo.get(job_id)

    def match_job(self, resume_text: str, job_id: str, resume_skills: List[str] = None) -> dict:
        job = self.repo.get(job_id)
        if not job:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Job not found")
        return self.matcher.match(resume_text, job.description or "", resume_skills)

    def fetch_for_user(self, user: User) -> int:
        """Called by scheduler: fetch based on user preferences."""
        total = 0
        for title in (user.preferred_titles or ["Software Engineer"]):
            for location in (user.preferred_locations or [None]):
                total += self.fetch_and_store_jobs(title, location)
        return total
