"""
Lever public API adapter.
Uses Lever's public job board API - no auth required.
"""
import requests
import hashlib
from typing import List
from providers.base_provider import BaseJobProvider, NormalizedJob
from utils.logger import app_logger

POPULAR_LEVER_COMPANIES = [
    "netflix", "reddit", "lyft", "coinbase", "robinhood",
    "canva", "discord", "duolingo", "plaid",
]


class LeverProvider(BaseJobProvider):
    BASE_URL = "https://api.lever.co/v0/postings/{company}"

    def fetch_jobs(self, query: str, location: str = None, limit: int = 50) -> List[NormalizedJob]:
        results = []
        for company in POPULAR_LEVER_COMPANIES:
            if len(results) >= limit:
                break
            try:
                url = self.BASE_URL.format(company=company)
                resp = requests.get(url, params={"mode": "json"}, timeout=10)
                if resp.status_code != 200:
                    continue
                for job in resp.json():
                    title = job.get("text", "")
                    if query.lower() not in title.lower():
                        continue
                    job_location = job.get("categories", {}).get("location", "Remote")
                    if location and location.lower() not in job_location.lower():
                        continue
                    job_id = job.get("id", hashlib.md5(job.get("hostedUrl", "").encode()).hexdigest()[:8])
                    results.append(NormalizedJob(
                        title=title,
                        company=company.title(),
                        location=job_location,
                        description=job.get("descriptionPlain", ""),
                        skills=[],
                        salary="",
                        url=job.get("hostedUrl", ""),
                        source="lever",
                        external_id=f"lever_{job_id}",
                    ))
                    if len(results) >= limit:
                        break
            except Exception as e:
                app_logger.warning(f"Lever {company} failed: {e}")
        return results
