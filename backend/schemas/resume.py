from pydantic import BaseModel
from typing import Optional, List, Any
from uuid import UUID
from datetime import datetime


class ResumeResponse(BaseModel):
    id: UUID
    user_id: UUID
    original_filename: str
    file_type: str
    skills: List[str]
    experience: List[Any]
    projects: List[Any]
    education: List[Any]
    summary: Optional[str]
    strengths: List[str]
    weaknesses: List[str]
    missing_skills: List[str]
    recommended_keywords: List[str]
    is_analyzed: bool
    is_master: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ResumeAnalysisResult(BaseModel):
    strengths: List[str]
    weaknesses: List[str]
    missing_skills: List[str]
    recommended_keywords: List[str]


class TailoredResumeResponse(BaseModel):
    id: UUID
    source_resume_id: UUID
    job_id: Optional[UUID]
    updated_summary: Optional[str]
    updated_skills: List[str]
    improved_bullets: List[Any]
    full_tailored_text: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
