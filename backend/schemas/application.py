from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime, date
from models.application import ApplicationStatus


class ApplicationCreate(BaseModel):
    job_id: UUID
    notes: Optional[str] = None
    recruiter_name: Optional[str] = None
    recruiter_email: Optional[str] = None
    recruiter_linkedin: Optional[str] = None
    follow_up_date: Optional[date] = None


class ApplicationUpdate(BaseModel):
    status: Optional[ApplicationStatus] = None
    notes: Optional[str] = None
    recruiter_name: Optional[str] = None
    recruiter_email: Optional[str] = None
    recruiter_linkedin: Optional[str] = None
    follow_up_date: Optional[date] = None
    linkedin_message: Optional[str] = None
    initial_email: Optional[str] = None
    followup_email: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: UUID
    user_id: UUID
    job_id: UUID
    status: ApplicationStatus
    applied_at: datetime
    notes: Optional[str]
    follow_up_date: Optional[date]
    recruiter_name: Optional[str]
    recruiter_email: Optional[str]
    recruiter_linkedin: Optional[str]
    linkedin_message: Optional[str]
    initial_email: Optional[str]
    followup_email: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class ApplicationDashboard(BaseModel):
    total: int
    applied: int
    interview: int
    rejected: int
    offer: int
    accepted: int
    response_rate: float
    interview_rate: float


class RecruiterOutreachRequest(BaseModel):
    recruiter_name: str
    company: str
    job_description: str
    resume_id: UUID


class RecruiterOutreachResponse(BaseModel):
    linkedin_message: str
    initial_email: str
    followup_email: str
