from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.evaluation import Evaluation
from app.models.candidate import Candidate
from app.schemas.evaluation import EvaluationCreate, EvaluationUpdate, EvaluationResponse

router = APIRouter(prefix="/api/evaluations", tags=["evaluations"])


@router.get("/candidate/{candidate_id}", response_model=list[EvaluationResponse])
def list_evaluations(candidate_id: int, db: Session = Depends(get_db)):
    return (
        db.query(Evaluation)
        .filter(Evaluation.candidate_id == candidate_id)
        .order_by(Evaluation.created_at.desc())
        .all()
    )


@router.post("/", response_model=EvaluationResponse, status_code=201)
def create_evaluation(data: EvaluationCreate, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == data.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    evaluation = Evaluation(**data.model_dump())
    db.add(evaluation)
    db.commit()
    db.refresh(evaluation)
    return evaluation


@router.put("/{evaluation_id}", response_model=EvaluationResponse)
def update_evaluation(
    evaluation_id: int, data: EvaluationUpdate, db: Session = Depends(get_db)
):
    evaluation = db.query(Evaluation).filter(Evaluation.id == evaluation_id).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="评估记录不存在")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(evaluation, key, value)
    db.commit()
    db.refresh(evaluation)
    return evaluation


@router.delete("/{evaluation_id}", status_code=204)
def delete_evaluation(evaluation_id: int, db: Session = Depends(get_db)):
    evaluation = db.query(Evaluation).filter(Evaluation.id == evaluation_id).first()
    if not evaluation:
        raise HTTPException(status_code=404, detail="评估记录不存在")
    db.delete(evaluation)
    db.commit()
