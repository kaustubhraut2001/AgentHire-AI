"""
Greenhouse public API adapter.
Uses Greenhouse's public job board API - no auth required.
"""
import requests
import hashlib
from typing import List
from providers.base_provider import BaseJobProvider, NormalizedJob
from utils.logger import app_logger

POPULAR_COMPANIES = [
    "airbnb", "stripe", "notion", "figma", "linear", "vercel",
    "supabase", "planetscale", "retool", "brex",
]


class GreenhouseProvider(BaseJobProvider):
    BASE_URL = "https://boards-api.greenhouse.io/v1/boards/{company}/jobs"

    def fetch_jobs(self, query: str, location: str = None, limit: int = 50) -> List[NormalizedJob]:
        results = []
        for company in POPULAR_COMPANIES:
            if len(results) >= limit:
                break
            try:
                url = self.BASE_URL.format(company=company)
                resp = requests.get(url, timeout=10)
                if resp.status_code != 200:
                    continue
                data = resp.json()
                for job in data.get("jobs", []):
                    title = job.get("title", "")
                    if query.lower() not in title.lower():
                        continue
                    job_location = job.get("location", {}).get("name", "Remote")
                    if location and location.lower() not in job_location.lower():
                        continue
                    external_id = f"greenhouse_{job.get('id', hashlib.md5(job.get('absolute_url','').encode()).hexdigest()[:8])}"
                    results.append(NormalizedJob(
                        title=title,
                        company=job.get("metadata", [{}])[0].get("value", company.title()) if job.get("metadata") else company.title(),
                        location=job_location,
                        description=job.get("content", ""),
                        skills=[],
                        salary="",
                        url=job.get("absolute_url", ""),
                        source="greenhouse",
                        external_id=external_id,
                    ))
                    if len(results) >= limit:
                        break
            except Exception as e:
                app_logger.warning(f"Greenhouse {company} failed: {e}")
        return results
