from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.questionnaire import QuestionnaireTemplate, QuestionnaireResponse
from app.models.candidate import Candidate
from app.schemas.questionnaire import (
    QuestionnaireTemplateCreate,
    QuestionnaireTemplateResponse,
    QuestionnaireResponseCreate,
    QuestionnaireResponseOut,
)

router = APIRouter(prefix="/api/questionnaires", tags=["questionnaires"])


# ---- 问卷模板 ----
@router.get("/templates", response_model=list[QuestionnaireTemplateResponse])
def list_templates(db: Session = Depends(get_db)):
    return db.query(QuestionnaireTemplate).order_by(QuestionnaireTemplate.created_at.desc()).all()


@router.get("/templates/{template_id}", response_model=QuestionnaireTemplateResponse)
def get_template(template_id: int, db: Session = Depends(get_db)):
    tpl = db.query(QuestionnaireTemplate).filter(QuestionnaireTemplate.id == template_id).first()
    if not tpl:
        raise HTTPException(status_code=404, detail="问卷模板不存在")
    return tpl


@router.post("/templates", response_model=QuestionnaireTemplateResponse, status_code=201)
def create_template(data: QuestionnaireTemplateCreate, db: Session = Depends(get_db)):
    tpl = QuestionnaireTemplate(**data.model_dump())
    db.add(tpl)
    db.commit()
    db.refresh(tpl)
    return tpl


@router.delete("/templates/{template_id}", status_code=204)
def delete_template(template_id: int, db: Session = Depends(get_db)):
    tpl = db.query(QuestionnaireTemplate).filter(QuestionnaireTemplate.id == template_id).first()
    if not tpl:
        raise HTTPException(status_code=404, detail="问卷模板不存在")
    db.delete(tpl)
    db.commit()


# ---- 问卷回答 ----
@router.get("/responses/candidate/{candidate_id}", response_model=list[QuestionnaireResponseOut])
def list_responses(candidate_id: int, db: Session = Depends(get_db)):
    return (
        db.query(QuestionnaireResponse)
        .filter(QuestionnaireResponse.candidate_id == candidate_id)
        .all()
    )


@router.post("/responses", response_model=QuestionnaireResponseOut, status_code=201)
def create_response(data: QuestionnaireResponseCreate, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == data.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    tpl = db.query(QuestionnaireTemplate).filter(QuestionnaireTemplate.id == data.template_id).first()
    if not tpl:
        raise HTTPException(status_code=404, detail="问卷模板不存在")
    resp = QuestionnaireResponse(**data.model_dump())
    db.add(resp)
    db.commit()
    db.refresh(resp)
    return resp
