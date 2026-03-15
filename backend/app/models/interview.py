import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Date, Enum, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class InterviewType(str, enum.Enum):
    PHONE = "phone"
    VIDEO = "video"
    ONSITE = "onsite"


class InterviewResult(str, enum.Enum):
    PENDING = "pending"
    PASS = "pass"
    FAIL = "fail"


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    round = Column(Integer, nullable=False)
    interviewer = Column(String(100))
    interview_date = Column(DateTime)
    interview_type = Column(Enum(InterviewType), default=InterviewType.ONSITE)
    result = Column(Enum(InterviewResult), default=InterviewResult.PENDING)
    feedback = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="interviews")
