from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class QuestionnaireTemplateCreate(BaseModel):
    title: str
    description: Optional[str] = None
    questions: list  # [{id, type, label, options?, required}]
    is_active: Optional[bool] = True


class QuestionnaireTemplateResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    questions: list
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class QuestionnaireResponseCreate(BaseModel):
    candidate_id: int
    template_id: int
    answers: dict  # {question_id: answer_value}


class QuestionnaireResponseOut(BaseModel):
    id: int
    candidate_id: int
    template_id: int
    answers: dict
    created_at: datetime

    model_config = {"from_attributes": True}
