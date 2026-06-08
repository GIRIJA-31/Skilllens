"""
AI Resume Skill Gap Analyzer — Complete Backend
FastAPI + spaCy NLP + Scikit-learn ML
Run: uvicorn backend_complete:app --reload
"""

# ── DEPENDENCIES ──────────────────────────────────────────────────────────────
# pip install fastapi uvicorn python-jose[cryptography] passlib[bcrypt]
# pip install pymongo motor python-multipart pdfminer.six python-docx
# pip install spacy scikit-learn pandas numpy
# python -m spacy download en_core_web_sm

import os, re, json, io
from datetime import datetime, timedelta
from typing import Optional, List

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from jose import JWTError, jwt
from passlib.context import CryptContext
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import spacy

# PDF & DOCX parsing
try:
    from pdfminer.high_level import extract_text as extract_pdf_text
    from docx import Document as DocxDocument
except ImportError:
    print("Install pdfminer.six and python-docx for file support")

# ── CONFIG ────────────────────────────────────────────────────────────────────
SECRET_KEY = os.getenv("SECRET_KEY", "change-this-in-production-xyz-123")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "skilllens"

app = FastAPI(title="SkillLens API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2 = OAuth2PasswordBearer(tokenUrl="/auth/login")

# Load spaCy model
try:
    nlp = spacy.load("en_core_web_sm")
except:
    nlp = None
    print("spaCy model not loaded. Run: python -m spacy download en_core_web_sm")

# ── DB ─────────────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def startup():
    app.mongodb_client = AsyncIOMotorClient(MONGO_URL)
    app.db = app.mongodb_client[DB_NAME]
    # Seed job roles
    existing = await app.db.job_roles.count_documents({})
    if existing == 0:
        await app.db.job_roles.insert_many(JOB_ROLES_DATASET)
    print("✓ Database connected and seeded")

@app.on_event("shutdown")
async def shutdown():
    app.mongodb_client.close()

# ── DATASET ───────────────────────────────────────────────────────────────────
JOB_ROLES_DATASET = [
    {
        "id": "swe", "title": "Software Engineer", "category": "Engineering",
        "salary_min": 95000, "salary_max": 160000, "demand": "Very High",
        "core_skills": ["javascript","python","data structures","algorithms","git","rest apis","sql","problem solving"],
        "secondary_skills": ["typescript","react","node.js","docker","aws","system design","ci/cd"],
        "description": "Build and maintain scalable software systems and applications."
    },
    {
        "id": "ds", "title": "Data Scientist", "category": "Data & AI",
        "salary_min": 105000, "salary_max": 175000, "demand": "High",
        "core_skills": ["python","machine learning","statistics","pandas","numpy","data analysis","sql","scikit-learn"],
        "secondary_skills": ["tensorflow","pytorch","r","spark","tableau","nlp","deep learning","data visualization"],
        "description": "Analyze complex datasets to derive actionable business insights."
    },
    {
        "id": "fe", "title": "Frontend Developer", "category": "Engineering",
        "salary_min": 80000, "salary_max": 140000, "demand": "High",
        "core_skills": ["html","css","javascript","react","responsive design","git","rest apis","typescript"],
        "secondary_skills": ["next.js","vue.js","tailwind css","testing","performance optimization","accessibility","webpack"],
        "description": "Create beautiful and performant user interfaces."
    },
    {
        "id": "ml", "title": "ML Engineer", "category": "Data & AI",
        "salary_min": 120000, "salary_max": 200000, "demand": "Very High",
        "core_skills": ["python","machine learning","deep learning","tensorflow","pytorch","mlops","docker","statistics"],
        "secondary_skills": ["kubernetes","aws sagemaker","data engineering","spark","nlp","computer vision","model deployment"],
        "description": "Design, build and deploy production ML systems at scale."
    },
    {
        "id": "be", "title": "Backend Developer", "category": "Engineering",
        "salary_min": 90000, "salary_max": 155000, "demand": "High",
        "core_skills": ["python","java","node.js","rest apis","sql","databases","git","system design"],
        "secondary_skills": ["microservices","docker","aws","redis","message queues","graphql","authentication","testing"],
        "description": "Build robust server-side systems, APIs and data infrastructure."
    },
    {
        "id": "devops", "title": "DevOps Engineer", "category": "Infrastructure",
        "salary_min": 100000, "salary_max": 170000, "demand": "Very High",
        "core_skills": ["linux","docker","kubernetes","ci/cd","aws","git","scripting","monitoring"],
        "secondary_skills": ["terraform","ansible","jenkins","prometheus","grafana","security","networking","python"],
        "description": "Bridge development and operations through automation."
    }
]

# ── SKILL TAXONOMY ────────────────────────────────────────────────────────────
SKILL_TAXONOMY = {
    # Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "ruby", "kotlin", "swift", "r", "scala", "php",
    # Frontend
    "react", "vue.js", "angular", "next.js", "html", "css", "tailwind css", "webpack", "vite", "svelte",
    # Backend
    "node.js", "django", "flask", "fastapi", "spring boot", "express.js", "graphql", "rest apis", "grpc",
    # Databases
    "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "cassandra", "dynamodb",
    # ML/AI
    "machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn", "keras", "nlp", "computer vision",
    "mlops", "data analysis", "statistics", "pandas", "numpy", "matplotlib", "data visualization",
    # Cloud & DevOps
    "aws", "gcp", "azure", "docker", "kubernetes", "terraform", "ci/cd", "jenkins", "github actions",
    "linux", "bash", "ansible", "prometheus", "grafana",
    # Tools
    "git", "github", "jira", "figma", "postman", "vs code", "jupyter",
    # Concepts
    "system design", "microservices", "algorithms", "data structures", "design patterns", "agile", "scrum"
}

# ── MODELS ────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class ResumeAnalysisResult(BaseModel):
    resume_id: str
    user_id: str
    name: str
    email: str
    skills: List[str]
    education: list
    experience: list
    projects: list
    resume_score: int
    ats_score: int
    job_matches: list
    analyzed_at: str

# ── AUTH HELPERS ──────────────────────────────────────────────────────────────
def hash_password(p): return pwd_ctx.hash(p)
def verify_password(plain, hashed): return pwd_ctx.verify(plain, hashed)
def create_token(data: dict, expires: timedelta = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)):
    to_encode = {**data, "exp": datetime.utcnow() + expires}
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: str = Depends(oauth2)):
    credentials_exception = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        uid: str = payload.get("sub")
        if uid is None: raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = await app.db.users.find_one({"_id": ObjectId(uid)})
    if user is None: raise credentials_exception
    return user

# ── NLP HELPERS ───────────────────────────────────────────────────────────────
def normalize_skill(skill: str) -> str:
    """Lowercase, strip, normalize whitespace."""
    return re.sub(r'\s+', ' ', skill.lower().strip())

def extract_skills_nlp(text: str) -> List[str]:
    """
    Multi-strategy skill extraction:
    1. Taxonomy matching (exact and fuzzy)
    2. spaCy NER for organization names (often tools/frameworks)
    3. Pattern-based extraction (after keywords like 'skills:', etc.)
    """
    text_lower = text.lower()
    found_skills = set()

    # Strategy 1: Taxonomy matching
    for skill in SKILL_TAXONOMY:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.add(skill.title() if len(skill) <= 3 else skill.capitalize() if skill.lower() == skill else skill)

    # Strategy 2: Pattern extraction (skills listed after keywords)
    skill_section_pattern = r'(?:skills?|technologies|tools?|tech stack|expertise)[:\s]+([^\n]{10,300})'
    matches = re.findall(skill_section_pattern, text_lower)
    for match in matches:
        # Split by common delimiters
        parts = re.split(r'[,|•·\t]+', match)
        for part in parts:
            clean = part.strip()
            if 2 <= len(clean) <= 40 and not any(c.isdigit() for c in clean[:2]):
                found_skills.add(clean.capitalize())

    # Strategy 3: spaCy NER (ORG entities often = tech companies/tools)
    if nlp:
        doc = nlp(text[:5000])  # Limit to 5k chars for speed
        for ent in doc.ents:
            if ent.label_ in ("ORG", "PRODUCT") and len(ent.text) < 30:
                norm = normalize_skill(ent.text)
                if norm in SKILL_TAXONOMY:
                    found_skills.add(ent.text)

    # Clean and deduplicate
    cleaned = []
    seen_norm = set()
    for skill in found_skills:
        n = normalize_skill(skill)
        if n not in seen_norm and len(n) >= 2:
            seen_norm.add(n)
            cleaned.append(skill.strip())

    return sorted(cleaned)

def extract_sections(text: str) -> dict:
    """Extract education, experience, projects from resume text."""
    sections = {"education": [], "experience": [], "projects": [], "certifications": []}
    
    # Education patterns
    edu_pattern = r'(?:b\.?s\.?|b\.?e\.?|b\.?tech|m\.?s\.?|m\.?tech|phd|bachelor|master|mba)[\s\w,]+(?:university|college|institute|school)'
    for match in re.finditer(edu_pattern, text, re.IGNORECASE):
        context = text[max(0, match.start()-10):match.end()+100]
        # Extract year
        year_match = re.search(r'20\d{2}', context)
        sections["education"].append({
            "degree": match.group(0).strip(),
            "institution": "",
            "year": year_match.group(0) if year_match else ""
        })
    
    # Experience pattern (Job title at Company)
    exp_pattern = r'([A-Z][a-z]+ (?:Engineer|Developer|Analyst|Manager|Designer|Scientist|Lead|Director))\s+(?:at|@|–|-)?\s*([A-Z][A-Za-z\s]+?)(?:\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|20\d{2}))'
    for match in re.finditer(exp_pattern, text):
        sections["experience"].append({
            "title": match.group(1).strip(),
            "company": match.group(2).strip(),
            "duration": "",
            "description": ""
        })
    
    # Certifications
    cert_pattern = r'(?:aws|google|microsoft|cisco|certified|certification)[^\n]{0,80}'
    for match in re.finditer(cert_pattern, text, re.IGNORECASE):
        sections["certifications"].append(match.group(0).strip())
    
    return sections

def calculate_resume_score(data: dict) -> int:
    """Multi-factor resume quality scoring."""
    score = 0
    skills = data.get("skills", [])
    
    # Skills (30 points max)
    score += min(len(skills) * 2.5, 30)
    
    # Experience (25 points)
    exp = data.get("experience", [])
    if len(exp) >= 3: score += 25
    elif len(exp) == 2: score += 18
    elif len(exp) == 1: score += 10
    
    # Education (15 points)
    if data.get("education"): score += 15
    
    # Projects (15 points)
    projects = data.get("projects", [])
    score += min(len(projects) * 5, 15)
    
    # Certifications (10 points)
    certs = data.get("certifications", [])
    score += min(len(certs) * 5, 10)
    
    # Contact info completeness (5 points)
    if data.get("email"): score += 3
    if data.get("phone"): score += 2
    
    return min(round(score), 100)

def calculate_ats_score(text: str, skills: list) -> int:
    """ATS compatibility scoring."""
    score = 50  # Base
    
    # Keyword density
    keyword_density = len(skills) / max(len(text.split()), 1) * 100
    if keyword_density > 3: score += 20
    elif keyword_density > 1.5: score += 10
    
    # Has quantified achievements (numbers/percentages)
    if re.search(r'\d+%|\$\d+|\d+x|\d+ (users|customers|projects|team)', text, re.I):
        score += 15
    
    # Has clear sections
    sections = ["experience", "education", "skills", "projects"]
    found_sections = sum(1 for s in sections if re.search(s, text, re.I))
    score += found_sections * 3
    
    # Length (500–1500 words ideal)
    word_count = len(text.split())
    if 500 <= word_count <= 1500: score += 10
    
    return min(score, 100)

# ── ML MATCHING ENGINE ────────────────────────────────────────────────────────
class JobMatchingEngine:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=5000)
        self._fitted = False

    def _skill_match_score(self, user_skills: list, job: dict) -> dict:
        """Calculate weighted skill match using cosine similarity + exact matching."""
        user_norm = {normalize_skill(s) for s in user_skills}
        core = job.get("core_skills", [])
        secondary = job.get("secondary_skills", [])
        
        # Exact matching (primary method)
        core_matched = [s for s in core if normalize_skill(s) in user_norm]
        sec_matched = [s for s in secondary if normalize_skill(s) in user_norm]
        core_missing = [s for s in core if normalize_skill(s) not in user_norm]
        sec_missing = [s for s in secondary if normalize_skill(s) not in user_norm]
        
        # Weighted score: core = 2x weight
        max_weight = len(core) * 2 + len(secondary)
        actual_weight = len(core_matched) * 2 + len(sec_matched)
        score = round((actual_weight / max(max_weight, 1)) * 100)
        
        # TF-IDF cosine similarity as secondary signal
        if not self._fitted:
            all_job_texts = [" ".join(j.get("core_skills", []) + j.get("secondary_skills", [])) for j in JOB_ROLES_DATASET]
            self.vectorizer.fit(all_job_texts)
            self._fitted = True
        
        user_text = " ".join(user_skills)
        job_text = " ".join(core + secondary)
        try:
            vecs = self.vectorizer.transform([user_text, job_text])
            cos_sim = cosine_similarity(vecs[0], vecs[1])[0][0]
            # Blend: 70% exact + 30% cosine
            score = round(0.7 * score + 0.3 * cos_sim * 100)
        except:
            pass
        
        return {
            "match_score": min(score, 100),
            "matched_core": core_matched,
            "matched_secondary": sec_matched,
            "missing_core": core_missing,
            "missing_secondary": sec_missing
        }

    def rank_jobs(self, user_skills: list, jobs: list) -> list:
        """Rank all jobs by match score."""
        results = []
        for job in jobs:
            match = self._skill_match_score(user_skills, job)
            results.append({
                **job,
                **match,
                "salary_range": f"${job.get('salary_min',0)//1000}k–${job.get('salary_max',0)//1000}k"
            })
        return sorted(results, key=lambda x: x["match_score"], reverse=True)

matching_engine = JobMatchingEngine()

# ── PDF/DOCX PARSING ──────────────────────────────────────────────────────────
def parse_file(file_content: bytes, filename: str) -> str:
    """Extract text from PDF or DOCX."""
    ext = filename.lower().split(".")[-1]
    try:
        if ext == "pdf":
            return extract_pdf_text(io.BytesIO(file_content))
        elif ext in ("docx", "doc"):
            doc = DocxDocument(io.BytesIO(file_content))
            return "\n".join(p.text for p in doc.paragraphs)
        else:
            return file_content.decode("utf-8", errors="ignore")
    except Exception as e:
        return file_content.decode("utf-8", errors="ignore")

# ── AUTH ROUTES ───────────────────────────────────────────────────────────────
@app.post("/auth/signup", response_model=Token)
async def signup(user: UserCreate):
    existing = await app.db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "name": user.name,
        "email": user.email,
        "hashed_password": hash_password(user.password),
        "created_at": datetime.utcnow(),
        "profile": {}
    }
    result = await app.db.users.insert_one(user_doc)
    token = create_token({"sub": str(result.inserted_id)})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/auth/login", response_model=Token)
async def login(form: OAuth2PasswordRequestForm = Depends()):
    user = await app.db.users.find_one({"email": form.username})
    if not user or not verify_password(form.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": str(user["_id"])})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/auth/me")
async def me(current_user=Depends(get_current_user)):
    return {"id": str(current_user["_id"]), "name": current_user["name"], "email": current_user["email"]}

# ── RESUME ROUTES ─────────────────────────────────────────────────────────────
@app.post("/resume/upload")
async def upload_resume(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user)
):
    """Upload resume file → parse → extract skills → match jobs."""
    content = await file.read()
    text = parse_file(content, file.filename)
    return await analyze_resume_text_internal(text, current_user)

@app.post("/resume/analyze")
async def analyze_resume_text(
    body: dict,
    current_user=Depends(get_current_user)
):
    """Analyze raw resume text."""
    text = body.get("text", "")
    if not text.strip():
        raise HTTPException(status_code=400, detail="Resume text is required")
    return await analyze_resume_text_internal(text, current_user)

async def analyze_resume_text_internal(text: str, current_user: dict) -> dict:
    """Core analysis pipeline."""
    # 1. Extract skills using NLP
    skills = extract_skills_nlp(text)
    
    # 2. Extract resume sections
    sections = extract_sections(text)
    
    # 3. Score resume
    resume_data = {"skills": skills, **sections, "email": "", "phone": ""}
    email_match = re.search(r'[\w.+-]+@[\w-]+\.\w+', text)
    phone_match = re.search(r'[\+\d][\d\s\-().]{8,}', text)
    if email_match: resume_data["email"] = email_match.group(0)
    if phone_match: resume_data["phone"] = phone_match.group(0).strip()
    
    name_match = re.match(r'^([A-Z][a-z]+ [A-Z][a-z]+)', text.strip())
    resume_data["name"] = name_match.group(1) if name_match else current_user.get("name", "")
    
    resume_score = calculate_resume_score(resume_data)
    ats_score = calculate_ats_score(text, skills)
    
    # 4. Job matching with ML engine
    jobs_from_db = await app.db.job_roles.find({}).to_list(100)
    if not jobs_from_db:
        jobs_from_db = JOB_ROLES_DATASET
    
    job_matches = matching_engine.rank_jobs(skills, jobs_from_db)
    
    # 5. Build result
    result = {
        "user_id": str(current_user["_id"]),
        "resume_text": text[:5000],  # Store truncated
        "name": resume_data["name"],
        "email": resume_data["email"],
        "phone": resume_data["phone"],
        "skills": skills,
        "education": sections["education"],
        "experience": sections["experience"],
        "projects": sections["projects"],
        "certifications": sections["certifications"],
        "resume_score": resume_score,
        "ats_score": ats_score,
        "job_matches": job_matches[:6],
        "analyzed_at": datetime.utcnow().isoformat()
    }
    
    # 6. Persist to MongoDB
    db_result = await app.db.analyses.insert_one(result)
    result["_id"] = str(db_result.inserted_id)
    
    return result

# ── HISTORY ROUTES ────────────────────────────────────────────────────────────
@app.get("/history")
async def get_history(current_user=Depends(get_current_user)):
    """Get user's analysis history."""
    analyses = await app.db.analyses.find(
        {"user_id": str(current_user["_id"])},
        {"_id": 1, "name": 1, "resume_score": 1, "ats_score": 1, "analyzed_at": 1,
         "skills": 1, "job_matches": {"$slice": 1}}
    ).sort("analyzed_at", -1).limit(20).to_list(20)
    
    for a in analyses:
        a["id"] = str(a.pop("_id"))
    return analyses

@app.get("/history/{analysis_id}")
async def get_analysis(analysis_id: str, current_user=Depends(get_current_user)):
    """Get specific analysis by ID."""
    analysis = await app.db.analyses.find_one({
        "_id": ObjectId(analysis_id),
        "user_id": str(current_user["_id"])
    })
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    analysis["id"] = str(analysis.pop("_id"))
    return analysis

# ── JOB ROUTES ────────────────────────────────────────────────────────────────
@app.get("/jobs")
async def get_job_roles():
    """Get all job roles in the database."""
    jobs = await app.db.job_roles.find({}, {"_id": 0}).to_list(100)
    return jobs or JOB_ROLES_DATASET

# ── COURSE RECOMMENDATIONS ─────────────────────────────────────────────────────
COURSE_RECOMMENDATIONS = {
    "python": [
        {"name": "Python for Everybody", "platform": "Coursera", "url": "https://coursera.org/specializations/python", "rating": 4.8, "free": True},
        {"name": "Complete Python Bootcamp", "platform": "Udemy", "url": "https://udemy.com/course/complete-python-bootcamp", "rating": 4.7, "free": False}
    ],
    "machine learning": [
        {"name": "Machine Learning Specialization", "platform": "Coursera", "url": "https://coursera.org/specializations/machine-learning-introduction", "rating": 4.9, "free": True},
        {"name": "Fast.ai Practical Deep Learning", "platform": "fast.ai", "url": "https://fast.ai", "rating": 4.9, "free": True}
    ],
    "react": [
        {"name": "React - The Complete Guide", "platform": "Udemy", "url": "https://udemy.com/course/react-the-complete-guide", "rating": 4.8, "free": False},
        {"name": "Full Stack Open", "platform": "University of Helsinki", "url": "https://fullstackopen.com", "rating": 4.9, "free": True}
    ],
    "docker": [
        {"name": "Docker & Kubernetes: The Practical Guide", "platform": "Udemy", "url": "https://udemy.com/course/docker-kubernetes", "rating": 4.7, "free": False},
        {"name": "Play with Docker", "platform": "Docker", "url": "https://labs.play-with-docker.com", "rating": 4.5, "free": True}
    ]
}

@app.post("/courses/recommend")
async def recommend_courses(body: dict, current_user=Depends(get_current_user)):
    """Recommend courses for a list of missing skills."""
    missing_skills = [normalize_skill(s) for s in body.get("skills", [])]
    recommendations = {}
    for skill in missing_skills[:10]:
        courses = COURSE_RECOMMENDATIONS.get(skill, [
            {"name": f"Learn {skill.title()} on Coursera", "platform": "Coursera",
             "url": f"https://coursera.org/search?query={skill.replace(' ','+')}",
             "rating": 4.5, "free": True}
        ])
        recommendations[skill] = courses
    return recommendations

# ── ADMIN ROUTES ───────────────────────────────────────────────────────────────
@app.get("/admin/stats")
async def admin_stats(current_user=Depends(get_current_user)):
    """System usage statistics."""
    total_users = await app.db.users.count_documents({})
    total_analyses = await app.db.analyses.count_documents({})
    today = datetime.utcnow().replace(hour=0, minute=0, second=0)
    today_analyses = await app.db.analyses.count_documents({"analyzed_at": {"$gte": today.isoformat()}})
    
    # Top skills across all resumes
    pipeline = [
        {"$unwind": "$skills"},
        {"$group": {"_id": "$skills", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 20}
    ]
    top_skills = await app.db.analyses.aggregate(pipeline).to_list(20)
    
    return {
        "total_users": total_users,
        "total_analyses": total_analyses,
        "today_analyses": today_analyses,
        "top_skills": top_skills
    }

@app.post("/admin/job-roles")
async def create_job_role(role: dict, current_user=Depends(get_current_user)):
    """Add new job role to database."""
    result = await app.db.job_roles.insert_one(role)
    return {"id": str(result.inserted_id)}

@app.put("/admin/job-roles/{role_id}")
async def update_job_role(role_id: str, role: dict, current_user=Depends(get_current_user)):
    """Update existing job role."""
    await app.db.job_roles.update_one({"_id": ObjectId(role_id)}, {"$set": role})
    return {"success": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend_complete:app", host="0.0.0.0", port=8000, reload=True)
