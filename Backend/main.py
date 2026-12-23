import hmac
import json
import os
import shutil
import uuid
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from groq import Groq
from pydantic import BaseModel
from pypdf import PdfReader

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

MODEL = "openai/gpt-oss-120b"
RESUME_PDF_PATH = Path("my_resume.pdf")
RESUME_CACHE_PATH = Path("resume_cache.json")

UPLOAD_DIR = Path("uploads")
CERT_UPLOAD_DIR = UPLOAD_DIR / "certificates"
CERT_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

PROJECTS_STORE_PATH = Path("projects_store.json")
CERTS_STORE_PATH = Path("certs_store.json")

app = FastAPI(title="Aayushman Singh Portfolio AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS if ALLOWED_ORIGINS else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serves uploaded certificate PDFs/images at http://localhost:8000/uploads/certificates/<file>
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


# -------------------- Schemas --------------------
class Experience(BaseModel):
    company: str | None = None
    role: str | None = None
    duration: str | None = None
    description: str | None = None
    skills_used: list[str] = []


class Resume(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    total_experience_years: float | None = None
    skills: list[str] = []
    experiences: list[Experience] = []
    education: list[str] = []
    projects: list[str] = []
    certifications: list[str] = []


class SkillEvidence(BaseModel):
    skill: str
    evidence: str


class JDMatchResult(BaseModel):
    alignment_score: int
    verdict: str
    matched_skills: list[SkillEvidence] = []
    missing_skills: list[str] = []
    reasoning: str
    recommendations: list[str] = []


class ChatRequest(BaseModel):
    question: str


RESUME_SCHEMA = Resume.model_json_schema()
MATCH_SCHEMA = JDMatchResult.model_json_schema()


# -------------------- Helpers --------------------
def read_pdf(file_path: Path) -> str:
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text


def parse_resume(resume_text: str) -> Resume:
    system_prompt = f"""
    You are an expert resume parser.
    Extract information from the resume based on meaning, not just exact headings.
    Include internships inside experiences and extract skills from across the entire resume.

    Return ONLY valid JSON matching this schema:
    {json.dumps(RESUME_SCHEMA)}

    Rules:
    1. Do not invent information.
    2. Use null for missing values and [] for empty lists.
    """
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Parse the following resume:\n\n{resume_text}"},
        ],
        response_format={"type": "json_object"},
    )
    data = json.loads(response.choices[0].message.content)
    return Resume(**data)


def get_cached_resume() -> Resume:
    if RESUME_CACHE_PATH.exists():
        return Resume(**json.loads(RESUME_CACHE_PATH.read_text(encoding="utf-8")))

    if not RESUME_PDF_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="No resume PDF found. Place my_resume.pdf in Backend/ or upload via Admin.",
        )

    resume_text = read_pdf(RESUME_PDF_PATH)
    resume = parse_resume(resume_text)
    RESUME_CACHE_PATH.write_text(resume.model_dump_json(indent=2), encoding="utf-8")
    return resume


def verify_admin_password(password: str):
    if not ADMIN_PASSWORD or not hmac.compare_digest(password, ADMIN_PASSWORD):
        raise HTTPException(status_code=401, detail="Invalid admin password.")


def load_json_list(path: Path) -> list:
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return []


def save_json_list(path: Path, data: list):
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


# -------------------- Public Endpoints --------------------
@app.get("/")
def home():
    return {"status": "online", "message": "Portfolio AI API is running"}


@app.get("/resume")
def get_resume():
    return get_cached_resume()


@app.get("/projects")
def list_projects():
    return load_json_list(PROJECTS_STORE_PATH)


@app.get("/certificates")
def list_certificates():
    return load_json_list(CERTS_STORE_PATH)


@app.post("/chat")
def chat(request: ChatRequest):
    resume = get_cached_resume()
    system_prompt = f"""
    You are an AI assistant representing the candidate on their portfolio website.
    Below is everything you know about the candidate:

    {resume.model_dump_json(indent=2)}

    Rules:
    1. Answer only using this information.
    2. Never hallucinate.
    3. If information is unavailable, say: "I don't have enough information to answer that."
    4. Be concise, professional, and conversational—as if HR is interviewing this candidate.
    """
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": request.question},
        ],
    )
    return {"answer": response.choices[0].message.content}


@app.post("/match-jd")
async def match_jd(
    jd_text: Optional[str] = Form(None),
    jd_file: Optional[UploadFile] = File(None),
):
    final_jd = (jd_text or "").strip()

    if jd_file:
        temp_path = Path(f"temp_{jd_file.filename}")
        content = await jd_file.read()
        temp_path.write_bytes(content)
        try:
            if jd_file.filename.lower().endswith(".pdf"):
                final_jd = read_pdf(temp_path)
            else:
                final_jd = content.decode("utf-8", errors="ignore")
        finally:
            if temp_path.exists():
                temp_path.unlink()

    if not final_jd:
        raise HTTPException(
            status_code=400, detail="Please provide a job description text or file."
        )

    resume = get_cached_resume()
    system_prompt = f"""
    You are an expert technical recruiter evaluating a candidate against a job description.
    Distinguish skills backed by concrete project/work evidence from bare keywords.

    Return ONLY valid JSON matching this schema:
    {json.dumps(MATCH_SCHEMA)}
    """
    user_prompt = f"""
    CANDIDATE RESUME:
    {resume.model_dump_json(indent=2)}

    JOB DESCRIPTION:
    {final_jd}
    """
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
    )
    result = JDMatchResult(**json.loads(response.choices[0].message.content))
    return result


# -------------------- Admin Endpoints --------------------
@app.post("/admin/upload-resume")
async def admin_upload_resume(
    password: str = Form(...),
    file: UploadFile = File(...),
):
    verify_admin_password(password)

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    content = await file.read()
    RESUME_PDF_PATH.write_bytes(content)

    resume_text = read_pdf(RESUME_PDF_PATH)
    resume = parse_resume(resume_text)
    RESUME_CACHE_PATH.write_text(resume.model_dump_json(indent=2), encoding="utf-8")

    return {
        "message": "Resume updated and AI knowledge base refreshed.",
        "resume": resume,
    }


@app.post("/admin/add-project")
def admin_add_project(
    password: str = Form(...),
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form("AI/ML"),
    live_url: Optional[str] = Form(None),
    github_url: Optional[str] = Form(None),
):
    verify_admin_password(password)
    projects = load_json_list(PROJECTS_STORE_PATH)
    new_project = {
        "id": str(uuid.uuid4())[:8],
        "title": title.strip(),
        "description": description.strip(),
        "category": category.strip(),
        "live_url": (live_url or "").strip() or None,
        "github_url": (github_url or "").strip() or None,
    }
    projects.insert(0, new_project)
    save_json_list(PROJECTS_STORE_PATH, projects)
    return {"message": "Project added successfully.", "project": new_project}


@app.post("/admin/add-certificate")
async def admin_add_certificate(
    password: str = Form(...),
    title: str = Form(...),
    issuer: Optional[str] = Form(None),
    issued_date: Optional[str] = Form(None),
    verify_url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    verify_admin_password(password)
    file_url = None

    if file and file.filename:
        ext = Path(file.filename).suffix.lower()
        if ext not in {".pdf", ".png", ".jpg", ".jpeg", ".webp"}:
            raise HTTPException(
                status_code=400, detail="Only PDF or image files are allowed."
            )
        safe_name = f"{uuid.uuid4().hex[:10]}{ext}"
        dest = CERT_UPLOAD_DIR / safe_name
        with dest.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        file_url = f"/uploads/certificates/{safe_name}"

    certs = load_json_list(CERTS_STORE_PATH)
    new_cert = {
        "id": str(uuid.uuid4())[:8],
        "title": title.strip(),
        "issuer": (issuer or "").strip() or None,
        "issued_date": (issued_date or "").strip() or None,
        "verify_url": (verify_url or "").strip() or None,
        "file_url": file_url,
    }
    certs.insert(0, new_cert)
    save_json_list(CERTS_STORE_PATH, certs)
    return {"message": "Certificate added successfully.", "certificate": new_cert}