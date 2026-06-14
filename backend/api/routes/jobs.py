from fastapi import APIRouter, Depends, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional
from database.connection import get_db
from schemas.job import JobResponse, JobMatchResult, JobSearchParams
from services.job_service import JobService
from api.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("/", response_model=dict)
def search_jobs(
    query: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search jobs with filters. Returns paginated results."""
    svc = JobService(db)
    result = svc.search_jobs(query, location, None, source, page, page_size)
    return {
        "jobs": [_job_to_dict(j) for j in result["jobs"]],
        "total": result["total"],
        "page": result["page"],
        "pages": result["pages"],
    }


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get job details by ID."""
    svc = JobService(db)
    job = svc.get_job(job_id)
    if not job:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/fetch", status_code=202)
def trigger_fetch(
    query: str = Query("Software Engineer"),
    location: Optional[str] = Query(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Manually trigger job fetching from all providers."""
    svc = JobService(db)
    background_tasks.add_task(svc.fetch_and_store_jobs, query, location)
    return {"message": "Job fetch started in background", "query": query, "location": location}


@router.post("/{job_id}/match", response_model=JobMatchResult)
def match_job(
    job_id: str,
    resume_id: str = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Match a resume against a job and get a compatibility score."""
    from repositories.resume_repository import ResumeRepository
    resume_repo = ResumeRepository(db)
    resume = resume_repo.get_user_resume(resume_id, current_user.id)
    if not resume:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Resume not found")
    svc = JobService(db)
    return svc.match_job(resume.raw_text or "", job_id, resume.skills or [])


def _job_to_dict(job) -> dict:
    return {
        "id": str(job.id),
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "description": job.description,
        "skills": job.skills or [],
        "salary": job.salary,
        "url": job.url,
        "source": job.source,
        "created_at": job.created_at.isoformat() if job.created_at else None,
    }
