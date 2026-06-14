from abc import ABC, abstractmethod
from typing import List, Dict, Any
from utils.logger import app_logger


class NormalizedJob:
    def __init__(
        self,
        title: str,
        company: str,
        location: str,
        description: str,
        skills: List[str],
        salary: str,
        url: str,
        source: str,
        external_id: str,
    ):
        self.title = title
        self.company = company
        self.location = location or "Remote"
        self.description = description or ""
        self.skills = skills or []
        self.salary = salary or ""
        self.url = url
        self.source = source
        self.external_id = external_id

    def to_dict(self) -> Dict[str, Any]:
        return {
            "title": self.title,
            "company": self.company,
            "location": self.location,
            "description": self.description,
            "skills": self.skills,
            "salary": self.salary,
            "url": self.url,
            "source": self.source,
            "external_id": self.external_id,
        }


class BaseJobProvider(ABC):
    """Abstract base for all job providers."""

    @abstractmethod
    def fetch_jobs(self, query: str, location: str = None, limit: int = 50) -> List[NormalizedJob]:
        pass

    def _safe_fetch(self, query: str, location: str, limit: int) -> List[NormalizedJob]:
        try:
            return self.fetch_jobs(query, location, limit)
        except Exception as e:
            app_logger.error(f"{self.__class__.__name__} fetch failed: {e}")
            return []
