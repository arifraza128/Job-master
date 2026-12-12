from __future__ import annotations

import json
import uuid
from dataclasses import asdict
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from backend.app.api.schemas import (
    AnalysisResponse,
    DeleteResumeResponse,
    GenerateResumeRequest,
    GenerateResumeResponse,
    JDParseRequest,
    JDParseResponse,
    ResumeParseResponse,
    SuggestionsRequest,
    SuggestionsResponse,
)
from backend.app.core.config import settings
from backend.app.core.logging import logger
from backend.app.core.security import FileValidationError, validate_uploaded_file
from backend.app.db.database import get_db
from backend.app.db.models import AnalysisRecord, ResumeRecord
from backend.app.generator.resume_generator import generate_resume_artifact
from backend.app.generator.suggestions import generate_recommendations
from backend.app.nlp.jd_parser import parse_job_description
from backend.app.parser.document_parser import ParsedResume, parse_resume_bytes
from backend.app.scoring.match_scorer import (
    INITIAL_WEIGHTS,
    OptionalMLInference,
    score_resume_against_jd,
)

router = APIRouter(prefix=settings.api_prefix, tags=["ats-analyzer"])


def _rehydrate_parsed_resume(record: ResumeRecord) -> ParsedResume:
    """Re-parse from stored extracted_text cleanly to reconstruct dataclass objects."""
    parsed = parse_resume_bytes(record.extracted_text.encode("utf-8"), ".txt")
    # Preserve original file_type and parseability metadata from upload time
    parsed.file_type = record.file_type
    p = record.parseability_payload
    parsed.parseability.status = p["status"]
    parsed.parseability.score = p["score"]
    parsed.parseability.extraction_success = p["extraction_success"]
    parsed.parseability.page_count = p["page_count"]
    parsed.parseability.layout_risks = p["layout_risks"]
    parsed.parseability.anti_gaming_flags = p["anti_gaming_flags"]
    parsed.parseability.issues = p["issues"]
    return parsed


@router.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
    }


@router.get("/model-info")
def model_info() -> dict[str, Any]:
    ml = OptionalMLInference()
    metrics_path = Path("ml/evaluation/metrics_report.json")
    eval_summary = None
    if metrics_path.exists():
        try:
            eval_summary = json.loads(metrics_path.read_text(encoding="utf-8"))
        except Exception:
            eval_summary = None

    return {
        "model_version": ml.loaded_model_version,
        "taxonomy_version": settings.taxonomy_version,
        "ml_match_model_loaded": ml.match_model is not None,
        "domain_auxiliary_model_loaded": ml.domain_model is not None,
        "initial_scoring_weights": INITIAL_WEIGHTS,
        "default_transient_processing": settings.default_transient,
        "evaluation_summary": eval_summary,
        "positioning": (
            "Decision-support Job Match Estimate and separate Resume Parseability diagnostic. "
            "Not an employer ATS score or interview prediction."
        ),
    }


@router.post("/resumes/parse", response_model=ResumeParseResponse)
async def parse_resume_endpoint(
    file: UploadFile = File(...),
    save_resume: bool = Form(default=False),
    db: Session = Depends(get_db),
) -> ResumeParseResponse:
    data = await file.read()
    try:
        validated = validate_uploaded_file(file.filename or "", data, file.content_type)
        parsed = parse_resume_bytes(data, validated.extension)
    except FileValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    resume_id = str(uuid.uuid4())
    is_transient = not save_resume
    storage_path: str | None = None

    # Only persist raw bytes if user explicitly opted into saving
    if save_resume:
        rand_name = f"{resume_id}{validated.extension}"
        dest = settings.temp_dir_path / rand_name
        dest.write_bytes(data)
        storage_path = str(dest)

    rec = ResumeRecord(
        id=resume_id,
        file_type=parsed.file_type,
        sha256=validated.sha256,
        is_transient=is_transient,
        storage_path=storage_path,
        extracted_text=parsed.raw_text,
        parsed_payload={
            "contact": parsed.contact,
            "sections": parsed.sections,
            "skills_found": parsed.skills_found,
            "estimated_years_experience": parsed.estimated_years_experience,
            "prompt_injection_flags": parsed.prompt_injection_flags,
        },
        parseability_payload=asdict(parsed.parseability),
    )
    db.add(rec)
    db.commit()

    logger.info("Parsed resume_id=%s type=%s transient=%s", resume_id, parsed.file_type, is_transient)
    return ResumeParseResponse(
        resume_id=resume_id,
        file_type=parsed.file_type,
        is_transient=is_transient,
        contact=parsed.contact,
        sections=parsed.sections,
        skills_found=parsed.skills_found,
        estimated_years_experience=parsed.estimated_years_experience,
        parseability=asdict(parsed.parseability),
        prompt_injection_flags=parsed.prompt_injection_flags,
    )


@router.post("/job-descriptions/parse", response_model=JDParseResponse)
def parse_jd_endpoint(payload: JDParseRequest) -> JDParseResponse:
    parsed = parse_job_description(payload.jd_text)
    return JDParseResponse(
        title=parsed.title,
        seniority_level=parsed.seniority_level,
        required_years_experience=parsed.required_years_experience,
        required_skills=parsed.required_skills,
        preferred_skills=parsed.preferred_skills,
        responsibilities=parsed.responsibilities,
        education_requirements=parsed.education_requirements,
        domains=parsed.domains,
        is_too_short_or_ambiguous=parsed.is_too_short_or_ambiguous,
        ambiguity_warnings=parsed.ambiguity_warnings,
        prompt_injection_flags=parsed.prompt_injection_flags,
    )


@router.post("/analyses", response_model=AnalysisResponse)
async def create_analysis_endpoint(
    jd_text: str = Form(...),
    resume_id: str | None = Form(default=None),
    file: UploadFile | None = File(default=None),
    save_resume: bool = Form(default=False),
    db: Session = Depends(get_db),
) -> AnalysisResponse:
    if not jd_text or not jd_text.strip():
        raise HTTPException(status_code=400, detail="Job description text is required.")
    if len(jd_text) > settings.max_jd_chars:
        raise HTTPException(status_code=400, detail=f"Job description exceeds {settings.max_jd_chars} characters.")

    parsed_resume: ParsedResume
    active_resume_id: str | None = resume_id

    if resume_id:
        record = db.get(ResumeRecord, resume_id)
        if not record:
            raise HTTPException(status_code=404, detail="Resume not found.")
        parsed_resume = _rehydrate_parsed_resume(record)
    elif file is not None:
        data = await file.read()
        try:
            validated = validate_uploaded_file(file.filename or "", data, file.content_type)
            parsed_resume = parse_resume_bytes(data, validated.extension)
        except FileValidationError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        active_resume_id = str(uuid.uuid4())
        storage_path: str | None = None
        if save_resume:
            dest = settings.temp_dir_path / f"{active_resume_id}{validated.extension}"
            dest.write_bytes(data)
            storage_path = str(dest)

        rec = ResumeRecord(
            id=active_resume_id,
            file_type=parsed_resume.file_type,
            sha256=validated.sha256,
            is_transient=not save_resume,
            storage_path=storage_path,
            extracted_text=parsed_resume.raw_text,
            parsed_payload={
                "contact": parsed_resume.contact,
                "sections": parsed_resume.sections,
                "skills_found": parsed_resume.skills_found,
                "estimated_years_experience": parsed_resume.estimated_years_experience,
                "prompt_injection_flags": parsed_resume.prompt_injection_flags,
            },
            parseability_payload=asdict(parsed_resume.parseability),
        )
        db.add(rec)
        db.flush()
    else:
        raise HTTPException(status_code=400, detail="Provide either 'resume_id' or an uploaded resume 'file'.")

    parsed_jd = parse_job_description(jd_text)
    analysis = score_resume_against_jd(parsed_resume, parsed_jd)
    sugg_bundle = generate_recommendations(parsed_resume, parsed_jd, analysis)

    analysis_id = str(uuid.uuid4())
    response_dict = {
        "analysis_id": analysis_id,
        "resume_id": active_resume_id,
        "match_score": analysis.match_score,
        "baseline_score": analysis.baseline_score,
        "ml_calibrated_score": analysis.ml_calibrated_score,
        "domain_compatibility_prob": analysis.domain_compatibility_prob,
        "score_type": analysis.score_type,
        "confidence_level": analysis.confidence_level,
        "confidence_band": list(analysis.confidence_band),
        "abstained": analysis.abstained,
        "one_line_summary": analysis.one_line_summary,
        "parseability": asdict(parsed_resume.parseability),
        "components": [asdict(c) for c in analysis.components],
        "weights_used": analysis.weights_used,
        "lexical_signals": analysis.lexical_signals,
        "recommendations": [asdict(r) for r in sugg_bundle.recommendations],
        "skills_to_develop_or_confirm": sugg_bundle.skills_to_develop_or_confirm,
        "model_version": analysis.model_version,
        "taxonomy_version": analysis.taxonomy_version,
        "input_fingerprint": analysis.input_fingerprint,
        "limitations": analysis.limitations,
    }

    analysis_rec = AnalysisRecord(
        id=analysis_id,
        resume_id=active_resume_id,
        jd_text=parsed_jd.raw_text,
        jd_payload=asdict(parsed_jd),
        match_score=analysis.match_score,
        result_payload=response_dict,
        model_version=analysis.model_version,
        taxonomy_version=analysis.taxonomy_version,
        input_fingerprint=analysis.input_fingerprint,
    )
    db.add(analysis_rec)
    db.commit()

    logger.info(
        "Created analysis_id=%s resume_id=%s match_score=%d parse_status=%s",
        analysis_id,
        active_resume_id,
        analysis.match_score,
        parsed_resume.parseability.status,
    )
    return AnalysisResponse(**response_dict)


@router.get("/analyses/{analysis_id}", response_model=AnalysisResponse)
def get_analysis_endpoint(analysis_id: str, db: Session = Depends(get_db)) -> AnalysisResponse:
    rec = db.get(AnalysisRecord, analysis_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return AnalysisResponse(**rec.result_payload)


@router.post("/resumes/{resume_id}/suggestions", response_model=SuggestionsResponse)
def resume_suggestions_endpoint(
    resume_id: str,
    payload: SuggestionsRequest,
    db: Session = Depends(get_db),
) -> SuggestionsResponse:
    rec = db.get(ResumeRecord, resume_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Resume not found.")
    parsed_resume = _rehydrate_parsed_resume(rec)
    parsed_jd = parse_job_description(payload.jd_text)
    analysis = score_resume_against_jd(parsed_resume, parsed_jd)
    bundle = generate_recommendations(parsed_resume, parsed_jd, analysis)
    return SuggestionsResponse(
        resume_id=resume_id,
        recommendations=[asdict(r) for r in bundle.recommendations],
        skills_to_develop_or_confirm=bundle.skills_to_develop_or_confirm,
        policy_note=bundle.policy_note,
    )


@router.post("/resumes/{resume_id}/generate", response_model=GenerateResumeResponse)
def generate_resume_endpoint(
    resume_id: str,
    payload: GenerateResumeRequest,
    db: Session = Depends(get_db),
) -> GenerateResumeResponse:
    if not payload.user_approved:
        raise HTTPException(
            status_code=400,
            detail="Explicit user approval (user_approved=true) is required before generating a revised resume.",
        )
    rec = db.get(ResumeRecord, resume_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Resume not found.")
    parsed_resume = _rehydrate_parsed_resume(rec)
    try:
        generated = generate_resume_artifact(
            resume=parsed_resume,
            output_format=payload.output_format,
            user_confirmed_skills=payload.user_confirmed_skills,
            approved_summary_override=payload.approved_summary_override,
            approved_bullet_edits=payload.approved_bullet_edits,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    logger.info("Generated resume_id=%s format=%s", resume_id, payload.output_format)
    return GenerateResumeResponse(
        resume_id=resume_id,
        output_format=generated.output_format,
        filename=generated.filename,
        revised_plain_text=generated.revised_plain_text,
        diff_unified=generated.diff_unified,
        change_log=generated.change_log,
        latex_source=generated.latex_source,
        file_base64=generated.file_base64,
        validation=generated.validation,
    )


@router.delete("/resumes/{resume_id}", response_model=DeleteResumeResponse)
def delete_resume_endpoint(resume_id: str, db: Session = Depends(get_db)) -> DeleteResumeResponse:
    rec = db.get(ResumeRecord, resume_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Resume not found.")

    purged_file = False
    if rec.storage_path:
        path = Path(rec.storage_path)
        if path.exists():
            path.unlink()
            purged_file = True

    analyses_count = (
        db.query(AnalysisRecord).filter(AnalysisRecord.resume_id == resume_id).count()
    )
    db.query(AnalysisRecord).filter(AnalysisRecord.resume_id == resume_id).delete()
    db.delete(rec)
    db.commit()

    verified_absent = (
        db.get(ResumeRecord, resume_id) is None
        and db.query(AnalysisRecord).filter(AnalysisRecord.resume_id == resume_id).count() == 0
    )
    logger.info("Purged resume_id=%s analyses=%d file=%s", resume_id, analyses_count, purged_file)
    return DeleteResumeResponse(
        resume_id=resume_id,
        deleted=True,
        purged_analyses_count=analyses_count,
        purged_file_on_disk=purged_file,
        verified_db_absent=verified_absent,
    )
