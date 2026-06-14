import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, JSON, Float, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from database.connection import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(512), nullable=False, index=True)
    company = Column(String(255), nullable=False, index=True)
    location = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    skills = Column(JSON, default=list)
    salary = Column(String(255), nullable=True)
    url = Column(String(2048), nullable=False)
    source = Column(String(50), nullable=False)  # linkedin, greenhouse, lever, wellfound
    external_id = Column(String(512), nullable=True, index=True)  # source-specific ID

    # Embedding for RAG
    # embedding stored as JSON array for compatibility
    embedding = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    applications = relationship("Application", back_populates="job")
    tailored_resumes = relationship("TailoredResume", back_populates=None)
