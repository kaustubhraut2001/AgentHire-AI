from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from database.connection import get_db
from schemas.application import (
    ApplicationCreate, ApplicationUpdate, ApplicationResponse,
    ApplicationDashboard, RecruiterOutreachRequest, RecruiterOutreachResponse
)
from services.application_service import ApplicationService
from api.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post("/", response_model=ApplicationResponse, status_code=201)
def create_application(
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Track a new job application."""
    svc = ApplicationService(db)
    return svc.create(data, current_user)


@router.get("/dashboard", response_model=ApplicationDashboard)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get application statistics dashboard."""
    svc = ApplicationService(db)
    stats = svc.get_dashboard(current_user)
    return ApplicationDashboard(**stats)


@router.get("/", response_model=List[ApplicationResponse])
def list_applications(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all applications for the current user."""
    svc = ApplicationService(db)
    return svc.list(current_user, page, page_size)


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific application."""
    svc = ApplicationService(db)
    return svc.get(application_id, current_user)


@router.put("/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: UUID,
    data: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update application status, notes, recruiter info."""
    svc = ApplicationService(db)
    return svc.update(application_id, data, current_user)


@router.delete("/{application_id}", status_code=204)
def delete_application(
    application_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete an application."""
    svc = ApplicationService(db)
    svc.delete(application_id, current_user)


@router.post("/{application_id}/outreach", response_model=RecruiterOutreachResponse)
def generate_outreach(
    application_id: UUID,
    resume_id: UUID = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate LinkedIn message, initial email, and follow-up email for a recruiter."""
    svc = ApplicationService(db)
    messages = svc.generate_outreach(application_id, resume_id, current_user)
    return RecruiterOutreachResponse(**messages)
