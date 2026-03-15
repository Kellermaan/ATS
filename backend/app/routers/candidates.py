from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.candidate import Candidate, PipelineStage
from app.schemas.candidate import (
    CandidateCreate, CandidateUpdate, CandidateResponse, CandidateListResponse
)

router = APIRouter(prefix="/api/candidates", tags=["candidates"])


@router.get("/", response_model=list[CandidateListResponse])
def list_candidates(
    search: Optional[str] = Query(None),
    stage: Optional[PipelineStage] = Query(None),
    position: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Candidate)
    if search:
        query = query.filter(
            or_(
                Candidate.name.ilike(f"%{search}%"),
                Candidate.email.ilike(f"%{search}%"),
                Candidate.phone.ilike(f"%{search}%"),
            )
        )
    if stage:
        query = query.filter(Candidate.stage == stage)
    if position:
        query = query.filter(Candidate.applied_position.ilike(f"%{position}%"))

    total = query.count()
    candidates = (
        query.order_by(Candidate.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return candidates


@router.get("/count")
def count_candidates(
    stage: Optional[PipelineStage] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Candidate)
    if stage:
        query = query.filter(Candidate.stage == stage)
    return {"count": query.count()}


@router.get("/stages-summary")
def stages_summary(db: Session = Depends(get_db)):
    """返回各阶段候选人数量"""
    result = {}
    for s in PipelineStage:
        result[s.value] = db.query(Candidate).filter(Candidate.stage == s).count()
    return result


@router.get("/{candidate_id}", response_model=CandidateResponse)
def get_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    return candidate


@router.post("/", response_model=CandidateResponse, status_code=201)
def create_candidate(data: CandidateCreate, db: Session = Depends(get_db)):
    existing = db.query(Candidate).filter(Candidate.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="该邮箱已存在")
    candidate = Candidate(**data.model_dump())
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return candidate


@router.put("/{candidate_id}", response_model=CandidateResponse)
def update_candidate(
    candidate_id: int, data: CandidateUpdate, db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(candidate, key, value)
    db.commit()
    db.refresh(candidate)
    return candidate


@router.delete("/{candidate_id}", status_code=204)
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    db.delete(candidate)
    db.commit()


@router.patch("/{candidate_id}/stage", response_model=CandidateResponse)
def update_stage(
    candidate_id: int, stage: PipelineStage, db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    candidate.stage = stage
    db.commit()
    db.refresh(candidate)
    return candidate
