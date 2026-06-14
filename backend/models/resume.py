import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, JSON, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from database.connection import Base

try:
    from pgvector.sqlalchemy import Vector
    VECTOR_AVAILABLE = True
except ImportError:
    VECTOR_AVAILABLE = False


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)

    # File info
    original_filename = Column(String(512), nullable=False)
    file_path = Column(String(1024), nullable=False)
    file_type = Column(String(10), nullable=False)  # pdf or docx

    # Extracted content
    raw_text = Column(Text, nullable=True)
    skills = Column(JSON, default=list)
    experience = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    education = Column(JSON, default=list)
    summary = Column(Text, nullable=True)

    # AI Analysis
    strengths = Column(JSON, default=list)
    weaknesses = Column(JSON, default=list)
    missing_skills = Column(JSON, default=list)
    recommended_keywords = Column(JSON, default=list)
    is_analyzed = Column(Boolean, default=False)

    is_master = Column(Boolean, default=False)  # primary/master resume

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="resumes")
    tailored_resumes = relationship("TailoredResume", back_populates="source_resume", cascade="all, delete-orphan")


class TailoredResume(Base):
    __tablename__ = "tailored_resumes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    source_resume_id = Column(UUID(as_uuid=True), ForeignKey("resumes.id"), nullable=False)
    job_id = Column(UUID(as_uuid=True), ForeignKey("jobs.id"), nullable=True)

    updated_summary = Column(Text, nullable=True)
    updated_skills = Column(JSON, default=list)
    improved_bullets = Column(JSON, default=list)
    full_tailored_text = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    source_resume = relationship("Resume", back_populates="tailored_resumes")
