from typing import List
from uuid import UUID
from sqlalchemy.orm import Session
from sqlalchemy import func
from models.application import Application, ApplicationStatus
from repositories.base import BaseRepository


class ApplicationRepository(BaseRepository[Application]):
    def __init__(self, db: Session):
        super().__init__(Application, db)

    def get_by_user(self, user_id: UUID, skip: int = 0, limit: int = 50) -> List[Application]:
        return self.db.query(Application).filter(
            Application.user_id == user_id
        ).order_by(Application.applied_at.desc()).offset(skip).limit(limit).all()

    def get_user_application(self, application_id: UUID, user_id: UUID):
        return self.db.query(Application).filter(
            Application.id == application_id, Application.user_id == user_id
        ).first()

    def get_stats(self, user_id: UUID) -> dict:
        results = self.db.query(
            Application.status, func.count(Application.id)
        ).filter(Application.user_id == user_id).group_by(Application.status).all()

        stats = {s.value: 0 for s in ApplicationStatus}
        total = 0
        for status, count in results:
            stats[status.value] = count
            total += count

        responded = stats.get("interview", 0) + stats.get("rejected", 0) + \
                    stats.get("offer", 0) + stats.get("accepted", 0)
        response_rate = (responded / total * 100) if total > 0 else 0.0
        interview_rate = (stats.get("interview", 0) / total * 100) if total > 0 else 0.0

        return {
            "total": total,
            "response_rate": round(response_rate, 1),
            "interview_rate": round(interview_rate, 1),
            **stats,
        }
