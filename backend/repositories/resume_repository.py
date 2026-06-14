from typing import Optional, List
from uuid import UUID
from sqlalchemy.orm import Session
from models.resume import Resume, TailoredResume
from repositories.base import BaseRepository


class ResumeRepository(BaseRepository[Resume]):
    def __init__(self, db: Session):
        super().__init__(Resume, db)

    def get_by_user(self, user_id: UUID) -> List[Resume]:
        return self.db.query(Resume).filter(Resume.user_id == user_id).order_by(Resume.created_at.desc()).all()

    def get_master_resume(self, user_id: UUID) -> Optional[Resume]:
        return self.db.query(Resume).filter(
            Resume.user_id == user_id, Resume.is_master == True
        ).first()

    def get_user_resume(self, resume_id: UUID, user_id: UUID) -> Optional[Resume]:
        return self.db.query(Resume).filter(
            Resume.id == resume_id, Resume.user_id == user_id
        ).first()


class TailoredResumeRepository(BaseRepository[TailoredResume]):
    def __init__(self, db: Session):
        super().__init__(TailoredResume, db)

    def get_by_source(self, source_resume_id: UUID) -> List[TailoredResume]:
        return self.db.query(TailoredResume).filter(
            TailoredResume.source_resume_id == source_resume_id
        ).all()
