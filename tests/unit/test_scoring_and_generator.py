from pathlib import Path

from backend.app.generator.resume_generator import generate_resume_artifact
from backend.app.generator.suggestions import generate_recommendations
from backend.app.nlp.jd_parser import parse_job_description
from backend.app.parser.document_parser import parse_resume_bytes
from backend.app.scoring.match_scorer import score_resume_against_jd


def test_scoring_weight_redistribution_and_anti_gaming():
    resume_evidenced = parse_resume_bytes(
        (
            "Jane Demo\njane@example.invalid\n"
            "EXPERIENCE\nBackend Engineer | Synth | Jan 2022 - Present\n"
            "- Built Python and FastAPI microservices using Docker and PostgreSQL, reducing latency by 30%.\n"
            "SKILLS\nPython, FastAPI, Docker, PostgreSQL\n"
        ).encode("utf-8"),
        ".txt",
    )
    resume_dump_only = parse_resume_bytes(
        (
            "Jane Demo\njane@example.invalid\n"
            "EXPERIENCE\nOperations Coordinator | Synth | Jan 2022 - Present\n"
            "- Coordinated team schedules and office logistics.\n"
            "SKILLS\nPython, FastAPI, Docker, PostgreSQL\n"
        ).encode("utf-8"),
        ".txt",
    )
    # JD with no preferred skills and no education requirement -> weights must redistribute to 100
    jd = parse_job_description(
        "Backend Engineer\nRequired Qualifications\n- Python, FastAPI, Docker, PostgreSQL\n"
        "Key Responsibilities\n- Build low-latency Python FastAPI microservices."
    )

    score_ev = score_resume_against_jd(resume_evidenced, jd)
    score_dump = score_resume_against_jd(resume_dump_only, jd)

    assert abs(sum(score_ev.weights_used.values()) - 100.0) < 0.2
    assert score_ev.weights_used["preferred_qualifications"] == 0.0
    assert score_ev.weights_used["education_certifications"] == 0.0
    # Evidenced experience must score strictly higher than a bare skills-section keyword dump
    assert score_ev.match_score > score_dump.match_score


def test_regeneration_never_invents_unconfirmed_skills_and_exports_all_formats():
    sample_resume = parse_resume_bytes(Path("demo_data/sample_resume.txt").read_bytes(), ".txt")
    sample_jd = parse_job_description(Path("demo_data/sample_jd.txt").read_text(encoding="utf-8"))
    analysis = score_resume_against_jd(sample_resume, sample_jd)
    sugg = generate_recommendations(sample_resume, sample_jd, analysis)

    # Kubernetes is required in JD but not evidenced in sample_resume -> must be in skills_to_develop_or_confirm
    confirm_names = [x["skill"] for x in sugg.skills_to_develop_or_confirm]
    assert "Kubernetes" in confirm_names

    # Generate LaTeX WITHOUT confirming Kubernetes -> must NOT appear in output
    latex_res = generate_resume_artifact(sample_resume, output_format="latex", user_confirmed_skills=[])
    assert "Kubernetes" not in latex_res.revised_plain_text
    assert latex_res.validation["syntax_valid"] is True
    assert r"\begin{document}" in (latex_res.latex_source or "")

    # Generate DOCX WITH user-confirmed skill -> must appear & pass post-export re-parse
    docx_res = generate_resume_artifact(sample_resume, output_format="docx", user_confirmed_skills=["MLflow"])
    assert "MLflow" in docx_res.revised_plain_text
    assert docx_res.validation["reparse_success"] is True

    # Generate PDF -> must pass post-export re-parse via PyMuPDF
    pdf_res = generate_resume_artifact(sample_resume, output_format="pdf", user_confirmed_skills=[])
    assert pdf_res.validation["reparse_success"] is True
