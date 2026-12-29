import json
import os
from datetime import datetime, timezone
from typing import List, Optional

import joblib
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl

from engine import JobGuardDecisionEngine, SecureURLFetcher

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
URL_MODEL_PATH = os.path.join(BASE_DIR, "models/url_detector/url_model_calibrated.pkl")
JOB_MODEL_PATH = os.path.join(BASE_DIR, "models/job_fraud_detector/job_model_calibrated.pkl")
TFIDF_PATH = os.path.join(BASE_DIR, "models/job_fraud_detector/tfidf_vectorizer.pkl")
REPORT_PATH = os.path.join(BASE_DIR, "reports/accuracy_report.json")
HISTORY_PATH = os.path.join(BASE_DIR, "reports/history.json")
FEEDBACK_PATH = os.path.join(BASE_DIR, "reports/feedback.json")

app = FastAPI(title="JobGuard AI API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def strip_jobguard_prefix(request, call_next):
    if request.scope["path"].startswith("/jobguard-api"):
        request.scope["path"] = "/api" + request.scope["path"][len("/jobguard-api"):]
    return await call_next(request)

engine: Optional[JobGuardDecisionEngine] = None


def load_engine() -> Optional[JobGuardDecisionEngine]:
    global engine
    if (
        os.path.exists(URL_MODEL_PATH)
        and os.path.exists(JOB_MODEL_PATH)
        and os.path.exists(TFIDF_PATH)
    ):
        url_model = joblib.load(URL_MODEL_PATH)
        job_model = joblib.load(JOB_MODEL_PATH)
        tfidf = joblib.load(TFIDF_PATH)
        engine = JobGuardDecisionEngine(url_model, job_model, tfidf, SecureURLFetcher())
        print("JobGuardDecisionEngine loaded successfully.")
    else:
        print("Models not found yet. Run train.py to train and save models.")
        engine = None
    return engine


load_engine()


def _read_json_list(path: str) -> list:
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
                return data if isinstance(data, list) else []
        except Exception:
            return []
    return []


def _write_json_list(path: str, items: list):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2)


class AnalyzeRequest(BaseModel):
    url: HttpUrl


class ExtractedSection(BaseModel):
    heading: str
    paragraphs: List[str] = []
    bullets: List[str] = []


class ExtractedPageData(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    salary: Optional[str] = None
    duration: Optional[str] = None
    experience: Optional[str] = None
    contact_emails: List[str] = []
    meta_description: Optional[str] = None
    headings: List[str] = []
    sections: List[ExtractedSection] = []
    job_description: str = ""
    char_count: int = 0


class AnalyzeResponse(BaseModel):
    url: str
    domain: str
    is_job_posting: bool = True
    website_reachable: bool
    job_extraction_status: str
    evidence_confidence: str
    estimated_risk_percentage: Optional[float] = None
    classification: str
    detected_warnings: List[str]
    explanation: str
    url_risk_prob: Optional[float] = None
    job_risk_prob: Optional[float] = None
    extracted_data: Optional[ExtractedPageData] = None


class FeedbackRequest(BaseModel):
    url: str
    is_fraudulent: bool
    comments: Optional[str] = None


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "JobGuard AI Backend",
        "models_loaded": engine is not None,
    }


@app.post("/api/reload-models")
def reload_models():
    loaded = load_engine()
    return {"models_loaded": loaded is not None}


@app.get("/api/model-info")
def model_info():
    if os.path.exists(REPORT_PATH):
        with open(REPORT_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"message": "Model report not found. Run train.py first."}


@app.post("/api/analyze", response_model=AnalyzeResponse)
def analyze_url(request: AnalyzeRequest):
    if engine is None:
        load_engine()
    if engine is None:
        raise HTTPException(
            status_code=503,
            detail="Models are not trained yet. Run `python train.py --data-dir <csv_folder>` first.",
        )

    result = engine.analyze_url(str(request.url))

    history = _read_json_list(HISTORY_PATH)
    history_entry = {k: v for k, v in result.items() if k != "extracted_data"}
    if result.get("extracted_data") and result["extracted_data"].get("title"):
        history_entry["page_title"] = result["extracted_data"]["title"]
    entry = {**history_entry, "analyzed_at": datetime.now(timezone.utc).isoformat()}
    history.insert(0, entry)
    _write_json_list(HISTORY_PATH, history[:50])

    return AnalyzeResponse(**result)


@app.post("/api/feedback")
def submit_feedback(request: FeedbackRequest):
    items = _read_json_list(FEEDBACK_PATH)
    items.append(
        {
            "url": request.url,
            "is_fraudulent": request.is_fraudulent,
            "comments": request.comments,
            "submitted_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    _write_json_list(FEEDBACK_PATH, items)
    return {"status": "success", "message": "Feedback recorded for future retraining."}


@app.get("/api/analytics")
def get_analytics():
    history = _read_json_list(HISTORY_PATH)
    total = len(history)
    high_risk = sum(1 for item in history if "RED" in item.get("classification", ""))
    suspicious = sum(1 for item in history if "YELLOW" in item.get("classification", ""))
    low_risk = sum(1 for item in history if "GREEN" in item.get("classification", ""))
    return {
        "total_analyzed": total,
        "high_risk": high_risk,
        "suspicious": suspicious,
        "low_risk": low_risk,
    }


@app.get("/api/history")
def get_history():
    return _read_json_list(HISTORY_PATH)[:20]


FRONTEND_DIST = os.path.join(BASE_DIR, "frontend", "dist")
FRONTEND_ASSETS = os.path.join(FRONTEND_DIST, "assets")

if os.path.isdir(FRONTEND_ASSETS):
    app.mount("/assets", StaticFiles(directory=FRONTEND_ASSETS), name="assets")


@app.get("/{full_path:path}")
def serve_frontend(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    index_path = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.isfile(index_path):
        return FileResponse(index_path)
    return {
        "service": "JobGuard AI API",
        "status": "running",
        "docs": "/docs",
    }
