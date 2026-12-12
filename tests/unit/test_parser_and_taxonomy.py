from pathlib import Path

from backend.app.nlp.jd_parser import parse_job_description
from backend.app.nlp.taxonomy import default_taxonomy
from backend.app.parser.document_parser import parse_resume_bytes


def test_taxonomy_normalizes_synonyms():
    text = "Built services with Python3, Postgres, K8s, and GitHub Actions."
    skills = default_taxonomy.canonical_skill_names(text)
    assert "Python" in skills
    assert "PostgreSQL" in skills
    assert "Kubernetes" in skills
    assert "CI/CD" in skills


def test_resume_parser_extracts_sections_dates_and_evidence():
    sample_path = Path("demo_data/sample_resume.txt")
    parsed = parse_resume_bytes(sample_path.read_bytes(), ".txt")

    assert parsed.parseability.extraction_success is True
    assert parsed.parseability.status == "good"
    assert parsed.contact["email"] == "alex.morgan.demo@example.invalid"
    assert "experience" in parsed.sections
    assert "education" in parsed.sections
    assert "skills" in parsed.sections
    assert parsed.estimated_years_experience >= 2.5

    # FastAPI is in Experience -> evidenced_in_experience
    skill_map = {s["canonical_name"]: s for s in parsed.skills_found}
    assert skill_map["FastAPI"]["evidence_strength"] == "evidenced_in_experience"


def test_jd_parser_separates_required_and_preferred():
    jd_text = Path("demo_data/sample_jd.txt").read_text(encoding="utf-8")
    jd = parse_job_description(jd_text)

    assert jd.is_too_short_or_ambiguous is False
    assert "Python" in jd.required_skills
    assert "FastAPI" in jd.required_skills
    assert "Kubernetes" in jd.required_skills
    assert "MLflow" in jd.preferred_skills
    assert jd.required_years_experience == 3.0
    assert len(jd.responsibilities) >= 3
