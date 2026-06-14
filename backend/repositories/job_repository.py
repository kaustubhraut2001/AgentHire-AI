from typing import Optional, List
from uuid import UUID
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from models.job import Job
from repositories.base import BaseRepository


class JobRepository(BaseRepository[Job]):
    def __init__(self, db: Session):
        super().__init__(Job, db)

    def get_by_external_id(self, external_id: str, source: str) -> Optional[Job]:
        return self.db.query(Job).filter(
            Job.external_id == external_id, Job.source == source
        ).first()

    def search(self, query: str = None, location: str = None, skills: List[str] = None,
               source: str = None, skip: int = 0, limit: int = 20) -> List[Job]:
        q = self.db.query(Job)
        if query:
            q = q.filter(
                or_(
                    Job.title.ilike(f"%{query}%"),
                    Job.company.ilike(f"%{query}%"),
                    Job.description.ilike(f"%{query}%"),
                )
            )
        if location:
            q = q.filter(Job.location.ilike(f"%{location}%"))
        if source:
            q = q.filter(Job.source == source)
        return q.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()

    def count_search(self, query: str = None, location: str = None, source: str = None) -> int:
        q = self.db.query(func.count(Job.id))
        if query:
            q = q.filter(
                or_(
                    Job.title.ilike(f"%{query}%"),
                    Job.company.ilike(f"%{query}%"),
                    Job.description.ilike(f"%{query}%"),
                )
            )
        if location:
            q = q.filter(Job.location.ilike(f"%{location}%"))
        if source:
            q = q.filter(Job.source == source)
        return q.scalar()
