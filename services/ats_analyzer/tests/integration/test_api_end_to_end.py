from pathlib import Path

from fastapi.testclient import TestClient

from backend.app.db.database import init_db
from backend.app.main import app


def test_full_upload_analyze_suggest_generate_delete_flow():
    init_db()
    client = TestClient(app)

    # Health & model-info
    assert client.get("/api/v1/health").status_code == 200
    info = client.get("/api/v1/model-info").json()
    assert "taxonomy_version" in info

    resume_bytes = Path("demo_data/sample_resume.txt").read_bytes()
    jd_text = Path("demo_data/sample_jd.txt").read_text(encoding="utf-8")

    # 1. Analyze via transient upload
    resp = client.post(
        "/api/v1/analyses",
        files={"file": ("sample_resume.txt", resume_bytes, "text/plain")},
        data={"jd_text": jd_text, "save_resume": "true"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["score_type"] == "estimated_resume_jd_match"
    assert 0 <= body["match_score"] <= 100
    assert body["parseability"]["status"] == "good"
    analysis_id = body["analysis_id"]
    resume_id = body["resume_id"]
    assert resume_id is not None

    # 2. Retrieve stored analysis
    get_resp = client.get(f"/api/v1/analyses/{analysis_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["analysis_id"] == analysis_id

    # 3. Suggestions endpoint
    sugg_resp = client.post(
        f"/api/v1/resumes/{resume_id}/suggestions",
        json={"jd_text": jd_text},
    )
    assert sugg_resp.status_code == 200
    assert len(sugg_resp.json()["recommendations"]) >= 1

    # 4. Generate requires explicit user approval
    denied = client.post(
        f"/api/v1/resumes/{resume_id}/generate",
        json={"output_format": "latex", "user_approved": False},
    )
    assert denied.status_code == 400

    gen_resp = client.post(
        f"/api/v1/resumes/{resume_id}/generate",
        json={"output_format": "pdf", "user_confirmed_skills": ["MLflow"], "user_approved": True},
    )
    assert gen_resp.status_code == 200
    assert gen_resp.json()["validation"]["reparse_success"] is True

    # 5. Verified deletion & purge
    del_resp = client.delete(f"/api/v1/resumes/{resume_id}")
    assert del_resp.status_code == 200
    del_body = del_resp.json()
    assert del_body["deleted"] is True
    assert del_body["purged_file_on_disk"] is True
    assert del_body["verified_db_absent"] is True

    # Confirm analysis is also gone
    assert client.get(f"/api/v1/analyses/{analysis_id}").status_code == 404
