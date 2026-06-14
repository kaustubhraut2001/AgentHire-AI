from fastapi import APIRouter, Depends, UploadFile, File, Query
from sqlalchemy.orm import Session
from typing import List
from database.connection import get_db
from schemas.resume import ResumeResponse, TailoredResumeResponse
from services.resume_service import ResumeService
from api.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/upload", response_model=ResumeResponse, status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    set_as_master: bool = Query(False, description="Set this as the master resume"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload a PDF or DOCX resume. Extracts text, skills, experience, education."""
    svc = ResumeService(db)
    return await svc.upload_resume(file, current_user, set_as_master)


@router.get("/", response_model=List[ResumeResponse])
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all resumes for the current user."""
    svc = ResumeService(db)
    return svc.get_user_resumes(current_user)


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific resume by ID."""
    svc = ResumeService(db)
    return svc.get_resume(resume_id, current_user)


@router.post("/{resume_id}/analyze", response_model=ResumeResponse)
def analyze_resume(
    resume_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Trigger AI analysis on a resume. Returns strengths, weaknesses, missing skills."""
    svc = ResumeService(db)
    return svc.analyze_resume(resume_id, current_user)


@router.post("/{resume_id}/tailor", response_model=TailoredResumeResponse, status_code=201)
def tailor_resume(
    resume_id: str,
    job_id: str = Query(..., description="Target job ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate a tailored version of a resume for a specific job."""
    from repositories.job_repository import JobRepository
    job_repo = JobRepository(db)
    job = job_repo.get(job_id)
    if not job:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Job not found")
    svc = ResumeService(db)
    return svc.tailor_resume(resume_id, job.description or "", job_id, current_user)
