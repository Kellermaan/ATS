import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import UPLOAD_DIR
from app.models.candidate import Candidate
from app.services.resume_parser import parse_resume

router = APIRouter(prefix="/api/resumes", tags=["resumes"])

ALLOWED_EXTENSIONS = {".pdf"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post("/upload")
async def upload_resume(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # 验证文件类型
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="仅支持PDF格式简历")

    # 读取文件内容
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="文件大小不能超过10MB")

    # 保存文件
    safe_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    with open(file_path, "wb") as f:
        f.write(content)

    # 解析简历
    parsed = parse_resume(file_path)

    return {
        "file_path": safe_filename,
        "parsed_data": parsed,
    }


@router.post("/upload-and-create")
async def upload_and_create_candidate(
    file: UploadFile = File(...), db: Session = Depends(get_db)
):
    """上传简历并自动创建候选人条目"""
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="仅支持PDF格式简历")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="文件大小不能超过10MB")

    safe_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    with open(file_path, "wb") as f:
        f.write(content)

    parsed = parse_resume(file_path)

    # 检查邮箱是否已存在
    if parsed.get("email"):
        existing = db.query(Candidate).filter(Candidate.email == parsed["email"]).first()
        if existing:
            return {
                "candidate_id": existing.id,
                "message": "候选人已存在",
                "parsed_data": parsed,
                "is_existing": True,
            }

    candidate = Candidate(
        name=parsed.get("name") or "待补充",
        email=parsed.get("email"),
        phone=parsed.get("phone"),
        skills=parsed.get("skills", []),
        education=parsed.get("education", []),
        work_experience=parsed.get("work_experience", []),
        resume_file_path=safe_filename,
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)

    return {
        "candidate_id": candidate.id,
        "parsed_data": parsed,
        "is_existing": False,
    }
