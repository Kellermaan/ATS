import re
import pdfplumber


def extract_text_from_pdf(file_path: str) -> str:
    """从PDF文件中提取全部文本"""
    text = ""
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text


def parse_resume(file_path: str) -> dict:
    """
    从PDF简历中解析结构化信息。
    使用正则匹配常见字段，返回已提取和缺失的字段。
    """
    text = extract_text_from_pdf(file_path)
    result = {
        "raw_text": text,
        "name": None,
        "email": None,
        "phone": None,
        "education": [],
        "work_experience": [],
        "skills": [],
    }

    # 提取邮箱
    email_match = re.search(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", text)
    if email_match:
        result["email"] = email_match.group()

    # 提取电话号码 (中国手机号 / 国际格式)
    phone_match = re.search(r"(?:\+?\d{1,3}[\s\-]?)?\d{3}[\s\-]?\d{4}[\s\-]?\d{4}", text)
    if phone_match:
        result["phone"] = phone_match.group().strip()

    # 尝试提取姓名 (通常在简历第一行)
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    if lines:
        first_line = lines[0]
        # 如果第一行较短且不含特殊字符，可能是姓名
        if len(first_line) <= 20 and not re.search(r"[@\d]", first_line):
            result["name"] = first_line

    # 提取技能关键词
    skills_section = re.search(
        r"(?:技能|skills?|技术栈|专业技能)[：:\s]*(.*?)(?:\n\n|\Z)",
        text,
        re.IGNORECASE | re.DOTALL,
    )
    if skills_section:
        skills_text = skills_section.group(1)
        # 按逗号、顿号、分号、换行分割
        skills = re.split(r"[,，、;；\n\|/]", skills_text)
        result["skills"] = [s.strip() for s in skills if s.strip() and len(s.strip()) < 50]

    # 识别缺失字段
    missing_fields = []
    if not result["name"]:
        missing_fields.append("name")
    if not result["email"]:
        missing_fields.append("email")
    if not result["phone"]:
        missing_fields.append("phone")
    if not result["education"]:
        missing_fields.append("education")
    if not result["work_experience"]:
        missing_fields.append("work_experience")

    result["missing_fields"] = missing_fields
    return result
