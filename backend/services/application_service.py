from typing import List
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.application import Application, ApplicationStatus
from models.user import User
from repositories.application_repository import ApplicationRepository
from repositories.resume_repository import ResumeRepository
from repositories.job_repository import JobRepository
from agents.recruiter_message_agent import RecruiterMessageAgent
from schemas.application import ApplicationCreate, ApplicationUpdate
from utils.logger import app_logger


class ApplicationService:
    def __init__(self, db: Session):
        self.repo = ApplicationRepository(db)
        self.resume_repo = ResumeRepository(db)
        self.job_repo = JobRepository(db)
        self.outreach_agent = RecruiterMessageAgent()

    def create(self, data: ApplicationCreate, user: User) -> Application:
        job = self.job_repo.get(data.job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")

        app = Application(
            user_id=user.id,
            job_id=data.job_id,
            notes=data.notes,
            recruiter_name=data.recruiter_name,
            recruiter_email=data.recruiter_email,
            recruiter_linkedin=data.recruiter_linkedin,
            follow_up_date=data.follow_up_date,
        )
        return self.repo.create(app)

    def update(self, application_id: UUID, data: ApplicationUpdate, user: User) -> Application:
        app = self.repo.get_user_application(application_id, user.id)
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(app, field, value)
        return self.repo.update(app)

    def delete(self, application_id: UUID, user: User):
        app = self.repo.get_user_application(application_id, user.id)
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")
        self.repo.delete(app)

    def list(self, user: User, page: int = 1, page_size: int = 50) -> List[Application]:
        skip = (page - 1) * page_size
        return self.repo.get_by_user(user.id, skip, page_size)

    def get(self, application_id: UUID, user: User) -> Application:
        app = self.repo.get_user_application(application_id, user.id)
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")
        return app

    def get_dashboard(self, user: User) -> dict:
        return self.repo.get_stats(user.id)

    def generate_outreach(
        self, application_id: UUID, resume_id: UUID, user: User
    ) -> dict:
        app = self.get(application_id, user)
        resume = self.resume_repo.get_user_resume(resume_id, user.id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")

        job = self.job_repo.get(app.job_id)
        messages = self.outreach_agent.generate(
            recruiter_name=app.recruiter_name or "Hiring Manager",
            company=job.company if job else "the company",
            job_description=job.description if job else "",
            resume_text=resume.raw_text or "",
        )

        # Persist
        app.linkedin_message = messages["linkedin_message"]
        app.initial_email = messages["initial_email"]
        app.followup_email = messages["followup_email"]
        self.repo.update(app)
        return messages
