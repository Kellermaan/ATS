from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, ForeignKey, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


class QuestionnaireTemplate(Base):
    __tablename__ = "questionnaire_templates"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    questions = Column(JSON, nullable=False)
    # questions: [{id, type: "text"|"select"|"multiselect"|"rating", label, options?, required}]
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    responses = relationship("QuestionnaireResponse", back_populates="template")


class QuestionnaireResponse(Base):
    __tablename__ = "questionnaire_responses"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    template_id = Column(Integer, ForeignKey("questionnaire_templates.id"), nullable=False)
    answers = Column(JSON, nullable=False)  # {question_id: answer_value}
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="questionnaire_responses")
    template = relationship("QuestionnaireTemplate", back_populates="responses")
