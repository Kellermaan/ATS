# ATS - 招聘管理系统 (Applicant Tracking System)

HR 招聘管理系统，支持简历解析、候选人管理、面试流程追踪和多维度评估。

## 功能特性

- **PDF 简历解析**：上传 PDF 简历自动提取候选人信息（姓名、邮箱、电话、技能等）
- **信息补充**：简历中缺失的字段由候选人或 HR 手动补充
- **候选人数据库**：所有候选人信息汇聚到统一数据库，支持搜索和筛选
- **候选人详情**：每个候选人作为独立条目，点击查看完整信息
- **多维度评估**：支持技术能力、沟通能力、团队协作等多维度打分评估
- **面试记录**：记录每轮面试的面试官、方式、结果和反馈
- **流程追踪**：完整的招聘流程追踪（投递 → 筛选 → 一面/二面/三面 → Offer → 入职/拒绝）
- **问卷管理**：创建和管理候选人调查问卷模板

## 技术栈

### 后端
- **FastAPI** - Python 异步 Web 框架
- **SQLAlchemy** - ORM 数据库操作
- **SQLite** - 轻量级数据库（可切换 PostgreSQL）
- **pdfplumber** - PDF 简历文本提取

### 前端
- **React 18** + **TypeScript**
- **Ant Design 5** - UI 组件库
- **React Router 6** - 路由管理
- **Vite** - 构建工具
- **Axios** - HTTP 请求

## 项目结构

```
ATS/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── config.py            # 配置
│   │   ├── database.py          # 数据库连接
│   │   ├── models/              # 数据模型
│   │   │   ├── candidate.py     # 候选人模型
│   │   │   ├── evaluation.py    # 评估模型
│   │   │   ├── interview.py     # 面试模型
│   │   │   └── questionnaire.py # 问卷模型
│   │   ├── schemas/             # Pydantic 数据校验
│   │   ├── routers/             # API 路由
│   │   │   ├── candidates.py    # 候选人 CRUD
│   │   │   ├── evaluations.py   # 评估管理
│   │   │   ├── interviews.py    # 面试管理
│   │   │   ├── questionnaires.py# 问卷管理
│   │   │   └── resumes.py       # 简历上传与解析
│   │   └── services/
│   │       └── resume_parser.py # 简历解析服务
│   ├── uploads/                 # 上传文件存储
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # 路由配置
│   │   ├── main.tsx             # 入口
│   │   ├── api/                 # API 客户端
│   │   ├── components/          # 通用组件
│   │   ├── pages/               # 页面组件
│   │   │   ├── Dashboard.tsx    # 仪表盘
│   │   │   ├── CandidateList.tsx    # 候选人列表
│   │   │   ├── CandidateDetail.tsx  # 候选人详情
│   │   │   ├── ResumeUpload.tsx     # 简历上传
│   │   │   └── QuestionnaireManager.tsx # 问卷管理
│   │   ├── types/               # TypeScript 类型
│   │   └── constants.ts         # 常量配置
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── README.md
```

## 快速启动

### 后端

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

后端 API 文档: http://localhost:8000/docs

### 前端

```bash
cd frontend
npm install
npm run dev
```

前端访问: http://localhost:5173

## API 概览

| 模块 | 端点 | 说明 |
|------|------|------|
| 候选人 | `GET /api/candidates/` | 列表查询（支持搜索/筛选） |
| 候选人 | `POST /api/candidates/` | 新增候选人 |
| 候选人 | `GET /api/candidates/{id}` | 获取详情 |
| 候选人 | `PUT /api/candidates/{id}` | 更新信息 |
| 候选人 | `PATCH /api/candidates/{id}/stage` | 更新流程阶段 |
| 简历 | `POST /api/resumes/upload` | 上传并解析简历 |
| 简历 | `POST /api/resumes/upload-and-create` | 上传简历并自动创建候选人 |
| 评估 | `GET /api/evaluations/candidate/{id}` | 获取候选人评估 |
| 评估 | `POST /api/evaluations/` | 添加评估 |
| 面试 | `GET /api/interviews/candidate/{id}` | 获取面试记录 |
| 面试 | `POST /api/interviews/` | 添加面试记录 |
| 问卷 | `GET /api/questionnaires/templates` | 问卷模板列表 |
| 问卷 | `POST /api/questionnaires/templates` | 创建问卷模板 |
| 问卷 | `POST /api/questionnaires/responses` | 提交问卷回答 |