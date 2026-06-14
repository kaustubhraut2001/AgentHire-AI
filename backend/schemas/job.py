from pydantic import BaseModel
from typing import Optional, List, Any
from uuid import UUID
from datetime import datetime


class JobResponse(BaseModel):
    id: UUID
    title: str
    company: str
    location: Optional[str]
    description: Optional[str]
    skills: List[str]
    salary: Optional[str]
    url: str
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


class JobMatchResult(BaseModel):
    match_score: float  # 0-100
    matched_skills: List[str]
    missing_skills: List[str]
    summary: str


class JobSearchParams(BaseModel):
    query: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[List[str]] = None
    source: Optional[str] = None
    page: int = 1
    page_size: int = 20
