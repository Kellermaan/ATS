import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey, Enum
from sqlalchemy.orm import relationship

from app.database import Base


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    dimension = Column(String(100), nullable=False)  # 评估维度: 技术能力/沟通能力/团队协作/学习能力等
    score = Column(Float, nullable=False)              # 1-10分
    comments = Column(Text)
    evaluator = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="evaluations")
