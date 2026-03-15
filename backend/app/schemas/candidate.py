from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, EmailStr

from app.models.candidate import PipelineStage


class CandidateCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[date] = None
    applied_position: Optional[str] = None
    education: Optional[list] = []
    work_experience: Optional[list] = []
    skills: Optional[list] = []
    self_introduction: Optional[str] = None
    source: Optional[str] = None
    stage: Optional[PipelineStage] = PipelineStage.APPLIED


class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[date] = None
    applied_position: Optional[str] = None
    education: Optional[list] = None
    work_experience: Optional[list] = None
    skills: Optional[list] = None
    self_introduction: Optional[str] = None
    source: Optional[str] = None
    stage: Optional[PipelineStage] = None


class CandidateResponse(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[date] = None
    applied_position: Optional[str] = None
    education: Optional[list] = []
    work_experience: Optional[list] = []
    skills: Optional[list] = []
    self_introduction: Optional[str] = None
    resume_file_path: Optional[str] = None
    source: Optional[str] = None
    stage: PipelineStage
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CandidateListResponse(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    applied_position: Optional[str] = None
    stage: PipelineStage
    source: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
