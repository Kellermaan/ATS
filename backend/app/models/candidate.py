import enum
from datetime import datetime, date
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, Date, Enum, JSON, ForeignKey, Float
)
from sqlalchemy.orm import relationship

from app.database import Base


class PipelineStage(str, enum.Enum):
    APPLIED = "applied"
    SCREENING = "screening"
    INTERVIEW_1 = "interview_1"
    INTERVIEW_2 = "interview_2"
    INTERVIEW_3 = "interview_3"
    OFFER = "offer"
    HIRED = "hired"
    REJECTED = "rejected"


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, index=True)
    phone = Column(String(30))
    gender = Column(String(10))
    birth_date = Column(Date)
    applied_position = Column(String(200))
    education = Column(JSON, default=list)       # [{degree, school, major, start, end}]
    work_experience = Column(JSON, default=list)  # [{company, title, start, end, description}]
    skills = Column(JSON, default=list)           # ["Python", "React", ...]
    self_introduction = Column(Text)
    resume_file_path = Column(String(500))
    source = Column(String(100))                  # 招聘渠道
    stage = Column(Enum(PipelineStage), default=PipelineStage.APPLIED)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    evaluations = relationship("Evaluation", back_populates="candidate", cascade="all, delete-orphan")
    interviews = relationship("Interview", back_populates="candidate", cascade="all, delete-orphan")
    questionnaire_responses = relationship("QuestionnaireResponse", back_populates="candidate", cascade="all, delete-orphan")
