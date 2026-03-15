from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import engine, Base
from app.config import UPLOAD_DIR
from app.routers import candidates, evaluations, interviews, questionnaires, resumes

# 创建所有表
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ATS - 招聘管理系统", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 静态文件 (上传的简历)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# 注册路由
app.include_router(candidates.router)
app.include_router(evaluations.router)
app.include_router(interviews.router)
app.include_router(questionnaires.router)
app.include_router(resumes.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
