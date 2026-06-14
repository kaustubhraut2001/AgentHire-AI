import os
import uuid
from pathlib import Path
from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from models.resume import Resume, TailoredResume
from models.user import User
from repositories.resume_repository import ResumeRepository, TailoredResumeRepository
from agents.resume_analyzer_agent import ResumeAnalyzerAgent
from agents.resume_tailor_agent import ResumeTailorAgent
from utils.file_parser import extract_text, parse_resume_sections, get_file_type
from utils.config import get_settings
from utils.logger import app_logger

settings = get_settings()


class ResumeService:
    def __init__(self, db: Session):
        self.repo = ResumeRepository(db)
        self.tailor_repo = TailoredResumeRepository(db)
        self.analyzer = ResumeAnalyzerAgent()
        self.tailor_agent = ResumeTailorAgent()

    async def upload_resume(self, file: UploadFile, user: User, set_as_master: bool = False) -> Resume:
        # Validate file type
        try:
            file_type = get_file_type(file.filename)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF and DOCX files are supported",
            )

        # Validate size
        contents = await file.read()
        max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
        if len(contents) > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit",
            )

        # Save file
        upload_dir = Path(settings.UPLOAD_DIR) / str(user.id)
        upload_dir.mkdir(parents=True, exist_ok=True)
        unique_name = f"{uuid.uuid4()}_{file.filename}"
        file_path = upload_dir / unique_name

        with open(file_path, "wb") as f:
            f.write(contents)

        # Extract text
        try:
            raw_text = extract_text(str(file_path), file_type)
        except Exception as e:
            app_logger.error(f"Text extraction failed: {e}")
            raw_text = ""

        # Parse sections
        sections = parse_resume_sections(raw_text)

        # If setting as master, unset existing master
        if set_as_master:
            existing = self.repo.get_master_resume(user.id)
            if existing:
                existing.is_master = False
                self.repo.update(existing)

        resume = Resume(
            user_id=user.id,
            original_filename=file.filename,
            file_path=str(file_path),
            file_type=file_type,
            raw_text=raw_text,
            skills=sections["skills"],
            experience=sections["experience"],
            projects=sections["projects"],
            education=sections["education"],
            summary=sections["summary"],
            is_master=set_as_master,
        )
        resume = self.repo.create(resume)
        app_logger.info(f"Resume uploaded: {resume.id} for user {user.id}")
        return resume

    def analyze_resume(self, resume_id: str, user: User) -> Resume:
        resume = self.repo.get_user_resume(resume_id, user.id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")

        if not resume.raw_text:
            raise HTTPException(status_code=400, detail="Resume has no text content to analyze")

        analysis = self.analyzer.analyze(resume.raw_text)
        resume.strengths = analysis["strengths"]
        resume.weaknesses = analysis["weaknesses"]
        resume.missing_skills = analysis["missing_skills"]
        resume.recommended_keywords = analysis["recommended_keywords"]
        resume.is_analyzed = True
        self.repo.update(resume)
        app_logger.info(f"Resume analyzed: {resume.id}")
        return resume

    def tailor_resume(self, resume_id: str, job_description: str, job_id: str, user: User) -> TailoredResume:
        resume = self.repo.get_user_resume(resume_id, user.id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")

        result = self.tailor_agent.tailor(resume.raw_text or "", job_description)
        tailored = TailoredResume(
            source_resume_id=resume.id,
            job_id=job_id,
            updated_summary=result["updated_summary"],
            updated_skills=result["updated_skills"],
            improved_bullets=result["improved_bullets"],
            full_tailored_text=result["full_tailored_text"],
        )
        return self.tailor_repo.create(tailored)

    def get_user_resumes(self, user: User):
        return self.repo.get_by_user(user.id)

    def get_resume(self, resume_id: str, user: User) -> Resume:
        resume = self.repo.get_user_resume(resume_id, user.id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        return resume
