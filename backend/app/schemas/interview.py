from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.models.interview import InterviewType, InterviewResult


class InterviewCreate(BaseModel):
    candidate_id: int
    round: int
    interviewer: Optional[str] = None
    interview_date: Optional[datetime] = None
    interview_type: Optional[InterviewType] = InterviewType.ONSITE
    result: Optional[InterviewResult] = InterviewResult.PENDING
    feedback: Optional[str] = None


class InterviewUpdate(BaseModel):
    round: Optional[int] = None
    interviewer: Optional[str] = None
    interview_date: Optional[datetime] = None
    interview_type: Optional[InterviewType] = None
    result: Optional[InterviewResult] = None
    feedback: Optional[str] = None


class InterviewResponse(BaseModel):
    id: int
    candidate_id: int
    round: int
    interviewer: Optional[str] = None
    interview_date: Optional[datetime] = None
    interview_type: InterviewType
    result: InterviewResult
    feedback: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
