from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class EvaluationCreate(BaseModel):
    candidate_id: int
    dimension: str
    score: float
    comments: Optional[str] = None
    evaluator: Optional[str] = None


class EvaluationUpdate(BaseModel):
    dimension: Optional[str] = None
    score: Optional[float] = None
    comments: Optional[str] = None
    evaluator: Optional[str] = None


class EvaluationResponse(BaseModel):
    id: int
    candidate_id: int
    dimension: str
    score: float
    comments: Optional[str] = None
    evaluator: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
