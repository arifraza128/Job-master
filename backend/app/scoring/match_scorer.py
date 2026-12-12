from __future__ import annotations

import hashlib
import math
import re
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from backend.app.core.config import settings
from backend.app.nlp.jd_parser import ParsedJD
from backend.app.parser.document_parser import ParsedResume

INITIAL_WEIGHTS: dict[str, float] = {
    "required_skills": 30.0,
    "responsibility_alignment": 20.0,
    "experience_and_seniority": 15.0,
    "role_domain_relevance": 10.0,
    "preferred_qualifications": 10.0,
    "evidence_and_impact": 10.0,
    "education_certifications": 5.0,
}

IMPACT_METRIC_RE = re.compile(
    r"(?:\b\d+(?:\.\d+)?\s*%|\$\d+|\b\d+(?:,\d{3})+\b|\b\d+(?:\.\d+)?x\b|"
    r"\b(?:reduced|improved|increased|automated|scaled|decreased|cut|saved|delivered|built|designed|deployed)\b)",
    re.I,
)

DEGREE_RESUME_RE = re.compile(
    r"\b(?:bachelor|b\.?s\.?|b\.?tech|b\.?e\.?|master|m\.?s\.?|m\.?tech|ph\.?d|doctorate|computer science|engineering)\b",
    re.I,
)

TOKEN_RE = re.compile(r"[a-z0-9\+\#\.]{2,}")


def _tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


def compute_tfidf_cosine(text_a: str, text_b: str) -> float:
    if not text_a.strip() or not text_b.strip():
        return 0.0
    try:
        vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), max_features=3000)
        mat = vec.fit_transform([text_a, text_b])
        score = float(cosine_similarity(mat[0:1], mat[1:2])[0, 0])
        return max(0.0, min(1.0, score))
    except ValueError:
        return 0.0


def compute_bm25_similarity(query_text: str, doc_text: str, k1: float = 1.5, b: float = 0.75) -> float:
    """Lightweight single-pair BM25 normalized to [0, 1] for lexical retrieval baseline."""
    q_tokens = _tokenize(query_text)
    d_tokens = _tokenize(doc_text)
    if not q_tokens or not d_tokens:
        return 0.0
    d_counts = Counter(d_tokens)
    q_unique = set(q_tokens)
    doc_len = len(d_tokens)
    avgdl = max(1.0, (len(q_tokens) + doc_len) / 2.0)

    raw_score = 0.0
    max_possible = 0.0
    for term in q_unique:
        tf = d_counts.get(term, 0)
        idf = math.log(1.0 + 1.5)  # smooth positive IDF for single-pair comparison
        max_possible += idf * ((k1 + 1.0) / (1.0 + k1 * (1.0 - b + b * (doc_len / avgdl))))
        if tf > 0:
            raw_score += idf * ((tf * (k1 + 1.0)) / (tf + k1 * (1.0 - b + b * (doc_len / avgdl))))
    if max_possible <= 0:
        return 0.0
    return max(0.0, min(1.0, raw_score / max_possible))


@dataclass
class ComponentScore:
    name: str
    score: float
    max_score: float
    applicable: bool
    matched: list[str]
    not_evidenced: list[str]
    evidence: list[str]
    confidence: str  # "high" | "medium" | "low"
    notes: str = ""


@dataclass
class MatchAnalysisResult:
    match_score: int  # 0-100 Job Match Estimate (normalized)
    baseline_score: int
    ml_calibrated_score: int | None
    domain_compatibility_prob: float | None
    score_type: str
    confidence_level: str  # "high" | "medium" | "low"
    confidence_band: tuple[int, int]
    abstained: bool
    one_line_summary: str
    components: list[ComponentScore]
    weights_used: dict[str, float]
    lexical_signals: dict[str, float]
    model_version: str
    taxonomy_version: str
    input_fingerprint: str
    limitations: list[str] = field(default_factory=list)


class OptionalMLInference:
    """Loads optional CPU-friendly trained scikit-learn/LightGBM artifacts if present."""

    def __init__(self, artifacts_dir: str | None = None) -> None:
        self.artifacts_path = Path(artifacts_dir or settings.model_artifacts_dir)
        self.domain_model: Any = None
        self.match_model: Any = None
        self.loaded_model_version: str = settings.model_version
        self._try_load()

    def _try_load(self) -> None:
        domain_file = self.artifacts_path / "domain_classifier.joblib"
        match_file = self.artifacts_path / "match_model.joblib"
        if domain_file.exists():
            try:
                self.domain_model = joblib.load(domain_file)
            except Exception:
                self.domain_model = None
        if match_file.exists():
            try:
                bundle = joblib.load(match_file)
                self.match_model = bundle
                if isinstance(bundle, dict) and bundle.get("model_version"):
                    self.loaded_model_version = str(bundle["model_version"])
            except Exception:
                self.match_model = None

    def predict_domain_prob(self, resume_text: str, jd_text: str) -> float | None:
        if self.domain_model is None:
            return None
        try:
            combined = f"RESUME: {resume_text[:2500]} [SEP] JD: {jd_text[:2500]}"
            proba = self.domain_model.predict_proba([combined])[0, 1]
            return round(float(proba), 4)
        except Exception:
            return None

    def predict_calibrated_score(self, features: dict[str, float]) -> int | None:
        if self.match_model is None:
            return None
        try:
            if isinstance(self.match_model, dict):
                model = self.match_model["model"]
                feature_names = self.match_model["feature_names"]
                vec = [[float(features.get(f, 0.0)) for f in feature_names]]
                if hasattr(model, "predict_proba"):
                    prob = float(model.predict_proba(vec)[0, 1])
                    return max(0, min(100, int(round(prob * 100))))
                pred = float(model.predict(vec)[0])
                # Map 0-4 rubric or 0-1 output onto 0-100
                if pred <= 1.0:
                    return max(0, min(100, int(round(pred * 100))))
                return max(0, min(100, int(round((pred / 4.0) * 100))))
        except Exception:
            return None
        return None


_ml_inference = OptionalMLInference()


def extract_structured_features(resume: ParsedResume, jd: ParsedJD) -> dict[str, float]:
    """Deterministic, reproducible feature vector shared by baseline scorer and ML pipeline."""
    resume_skills = {s["canonical_name"]: s for s in resume.skills_found}

    def _skill_coverage(target_skills: list[str]) -> float:
        if not target_skills:
            return 1.0
        total = 0.0
        for sk in target_skills:
            info = resume_skills.get(sk)
            if not info:
                continue
            strength = info["evidence_strength"]
            # Anti-gaming: skills evidenced in experience/projects outweigh keyword dumps
            if strength == "evidenced_in_experience":
                total += 1.0
            elif strength == "evidenced_in_credentials":
                total += 0.85
            else:
                total += 0.65
        return total / len(target_skills)

    req_cov = _skill_coverage(jd.required_skills)
    pref_cov = _skill_coverage(jd.preferred_skills)
    tfidf_cos = compute_tfidf_cosine(resume.raw_text, jd.raw_text)
    bm25_sim = compute_bm25_similarity(jd.raw_text, resume.raw_text)

    exp_text = "\n".join(
        b.text for b in resume.bullets if b.section in {"experience", "projects"}
    ) or resume.raw_text
    resp_text = "\n".join(jd.responsibilities) or jd.raw_text
    resp_tfidf = compute_tfidf_cosine(exp_text, resp_text)
    resp_bm25 = compute_bm25_similarity(resp_text, exp_text)
    resp_align = min(1.0, 0.55 * resp_tfidf + 0.45 * resp_bm25)

    # Experience ratio
    if jd.required_years_experience and jd.required_years_experience > 0:
        exp_ratio = min(1.0, resume.estimated_years_experience / jd.required_years_experience)
    elif jd.seniority_level in {"intern", "entry"}:
        # Experience-aware: do not over-penalize freshers/students for entry roles
        exp_ratio = 1.0 if (resume.estimated_years_experience >= 0 or "projects" in resume.sections) else 0.7
    else:
        exp_ratio = 0.8 if resume.estimated_years_experience >= 1.0 else 0.6

    # Domain overlap
    res_domains = {s["domain"] for s in resume.skills_found}
    jd_domains = set(jd.domains)
    domain_overlap = (
        len(res_domains & jd_domains) / len(jd_domains) if jd_domains else tfidf_cos
    )

    # Impact ratio
    exp_bullets = [b.text for b in resume.bullets if b.section in {"experience", "projects"}]
    impact_hits = sum(1 for b in exp_bullets if IMPACT_METRIC_RE.search(b))
    impact_ratio = min(1.0, impact_hits / max(1, min(len(exp_bullets), 5)))

    # Education match
    edu_text = resume.sections.get("education", "") + "\n" + resume.sections.get("certifications", "")
    edu_match = 1.0 if (not jd.education_requirements or DEGREE_RESUME_RE.search(edu_text)) else 0.3

    return {
        "required_skill_coverage": round(req_cov, 4),
        "preferred_skill_coverage": round(pref_cov, 4),
        "responsibility_alignment": round(resp_align, 4),
        "tfidf_cosine": round(tfidf_cos, 4),
        "bm25_similarity": round(bm25_sim, 4),
        "experience_ratio": round(exp_ratio, 4),
        "domain_overlap": round(domain_overlap, 4),
        "impact_ratio": round(impact_ratio, 4),
        "education_match": round(edu_match, 4),
        "parseability_score": round(resume.parseability.score / 100.0, 4),
    }


def _redistribute_weights(applicable_map: dict[str, bool]) -> dict[str, float]:
    """Redistribute weights of non-applicable JD categories proportionally so missing JD fields never penalize."""
    active_total = sum(w for k, w in INITIAL_WEIGHTS.items() if applicable_map.get(k, True))
    if active_total <= 0:
        return dict(INITIAL_WEIGHTS)
    adjusted: dict[str, float] = {}
    for k, w in INITIAL_WEIGHTS.items():
        if applicable_map.get(k, True):
            adjusted[k] = round((w / active_total) * 100.0, 2)
        else:
            adjusted[k] = 0.0
    return adjusted


def score_resume_against_jd(
    resume: ParsedResume,
    jd: ParsedJD,
    ml_inference: OptionalMLInference | None = None,
) -> MatchAnalysisResult:
    engine = ml_inference or _ml_inference
    feats = extract_structured_features(resume, jd)
    resume_skills = {s["canonical_name"]: s for s in resume.skills_found}

    applicable_map = {
        "required_skills": len(jd.required_skills) > 0,
        "responsibility_alignment": len(jd.responsibilities) > 0 or len(jd.raw_text) >= settings.min_jd_chars,
        "experience_and_seniority": jd.required_years_experience is not None or jd.seniority_level is not None,
        "role_domain_relevance": len(jd.domains) > 0 or bool(jd.title),
        "preferred_qualifications": len(jd.preferred_skills) > 0,
        "evidence_and_impact": True,
        "education_certifications": len(jd.education_requirements) > 0,
    }
    weights = _redistribute_weights(applicable_map)

    components: list[ComponentScore] = []

    # 1. Required Skill Coverage
    req_matched, req_not_evidenced, req_evidence = [], [], []
    for sk in jd.required_skills:
        info = resume_skills.get(sk)
        if info:
            req_matched.append(sk)
            strength_label = info["evidence_strength"].replace("_", " ")
            secs = ", ".join(info["sections"])
            req_evidence.append(f"{sk} ({strength_label}; sections: {secs})")
        else:
            req_not_evidenced.append(sk)
    req_max = weights["required_skills"]
    req_score = round(req_max * feats["required_skill_coverage"], 2)
    components.append(
        ComponentScore(
            name="required_skills",
            score=req_score,
            max_score=req_max,
            applicable=applicable_map["required_skills"],
            matched=req_matched,
            not_evidenced=req_not_evidenced,
            evidence=req_evidence,
            confidence="high" if jd.required_skills else "low",
            notes="Skills demonstrated in Experience/Projects receive full credit; bare Skills-list mentions receive reduced credit.",
        )
    )

    # 2. Responsibility Alignment
    resp_evidence: list[str] = []
    exp_bullets = [b for b in resume.bullets if b.section in {"experience", "projects"}]
    if jd.responsibilities and exp_bullets:
        for resp in jd.responsibilities[:5]:
            best_b = max(exp_bullets, key=lambda b: compute_bm25_similarity(resp, b.text))
            sim = compute_bm25_similarity(resp, best_b.text)
            if sim >= 0.15:
                resp_evidence.append(f"[{best_b.section}] {best_b.text[:140]}")
    resp_max = weights["responsibility_alignment"]
    resp_score = round(resp_max * feats["responsibility_alignment"], 2)
    components.append(
        ComponentScore(
            name="responsibility_alignment",
            score=resp_score,
            max_score=resp_max,
            applicable=applicable_map["responsibility_alignment"],
            matched=[f"{len(resp_evidence)} aligned bullet(s)"],
            not_evidenced=[] if resp_evidence else ["Direct responsibility overlap not clearly evidenced"],
            evidence=resp_evidence[:5],
            confidence="medium" if jd.responsibilities else "low",
            notes="Computed via TF-IDF cosine + BM25 alignment between JD responsibilities and resume experience/project bullets.",
        )
    )

    # 3. Experience & Seniority
    exp_max = weights["experience_and_seniority"]
    exp_score = round(exp_max * feats["experience_ratio"], 2)
    exp_matched = [f"Estimated {resume.estimated_years_experience:.1f} yrs from parsed experience dates"]
    exp_missing = []
    if jd.required_years_experience and resume.estimated_years_experience < jd.required_years_experience:
        exp_missing.append(
            f"JD asks for {jd.required_years_experience:.0f}+ years; resume dates show ~{resume.estimated_years_experience:.1f} years"
        )
    components.append(
        ComponentScore(
            name="experience_and_seniority",
            score=exp_score,
            max_score=exp_max,
            applicable=applicable_map["experience_and_seniority"],
            matched=exp_matched,
            not_evidenced=exp_missing,
            evidence=[d.raw for d in resume.dates if d.section == "experience"][:4],
            confidence="medium" if resume.dates else "low",
            notes="Experience-aware: intern/entry roles do not penalize lack of multi-year full-time history.",
        )
    )

    # 4. Role / Domain Relevance
    domain_prob = engine.predict_domain_prob(resume.raw_text, jd.raw_text)
    domain_signal = (
        0.6 * feats["domain_overlap"] + 0.4 * domain_prob
        if domain_prob is not None
        else feats["domain_overlap"]
    )
    dom_max = weights["role_domain_relevance"]
    dom_score = round(dom_max * min(1.0, domain_signal), 2)
    res_domains = sorted({s["domain"] for s in resume.skills_found})
    components.append(
        ComponentScore(
            name="role_domain_relevance",
            score=dom_score,
            max_score=dom_max,
            applicable=applicable_map["role_domain_relevance"],
            matched=sorted(set(res_domains) & set(jd.domains)),
            not_evidenced=sorted(set(jd.domains) - set(res_domains)),
            evidence=[f"JD title: {jd.title or 'unspecified'}"] + (
                [f"Auxiliary domain classifier compatibility: {domain_prob:.2f}"]
                if domain_prob is not None
                else []
            ),
            confidence="medium",
            notes="Combines taxonomy domain overlap and optional auxiliary domain classifier.",
        )
    )

    # 5. Preferred Qualifications
    pref_matched, pref_not_evidenced, pref_evidence = [], [], []
    for sk in jd.preferred_skills:
        info = resume_skills.get(sk)
        if info:
            pref_matched.append(sk)
            pref_evidence.append(f"{sk} (sections: {', '.join(info['sections'])})")
        else:
            pref_not_evidenced.append(sk)
    pref_max = weights["preferred_qualifications"]
    pref_score = round(pref_max * feats["preferred_skill_coverage"], 2) if applicable_map["preferred_qualifications"] else 0.0
    components.append(
        ComponentScore(
            name="preferred_qualifications",
            score=pref_score,
            max_score=pref_max,
            applicable=applicable_map["preferred_qualifications"],
            matched=pref_matched,
            not_evidenced=pref_not_evidenced,
            evidence=pref_evidence,
            confidence="high" if jd.preferred_skills else "low",
            notes="Not applicable when JD lists no preferred skills; weight is redistributed proportionally.",
        )
    )

    # 6. Evidence & Impact
    impact_evidence = [b.text[:140] for b in exp_bullets if IMPACT_METRIC_RE.search(b.text)][:4]
    imp_max = weights["evidence_and_impact"]
    imp_score = round(imp_max * feats["impact_ratio"], 2)
    components.append(
        ComponentScore(
            name="evidence_and_impact",
            score=imp_score,
            max_score=imp_max,
            applicable=True,
            matched=[f"{len(impact_evidence)} quantified/action-oriented bullet(s)"],
            not_evidenced=[] if impact_evidence else ["Measurable outcomes or concrete deliverables not evidenced"],
            evidence=impact_evidence,
            confidence="medium",
            notes="Checks for concrete metrics, scale, latency, cost, or clear engineering deliverables.",
        )
    )

    # 7. Education / Certifications
    edu_max = weights["education_certifications"]
    edu_score = round(edu_max * feats["education_match"], 2) if applicable_map["education_certifications"] else 0.0
    edu_section = resume.sections.get("education", "")
    components.append(
        ComponentScore(
            name="education_certifications",
            score=edu_score,
            max_score=edu_max,
            applicable=applicable_map["education_certifications"],
            matched=jd.education_requirements if feats["education_match"] >= 0.8 else [],
            not_evidenced=[] if feats["education_match"] >= 0.8 else jd.education_requirements,
            evidence=[edu_section[:140]] if edu_section else [],
            confidence="medium" if jd.education_requirements else "low",
            notes="Scored only when explicitly required or preferred in the JD.",
        )
    )

    baseline_score = max(0, min(100, int(round(sum(c.score for c in components)))))
    feats_for_ml = dict(feats)
    feats_for_ml["domain_compatibility_prob"] = (
        float(domain_prob) if domain_prob is not None else float(feats["domain_overlap"])
    )
    ml_calibrated = engine.predict_calibrated_score(feats_for_ml)

    # Abstain when extraction failed or JD is too short/ambiguous
    abstained = (not resume.parseability.extraction_success) or jd.is_too_short_or_ambiguous
    if abstained:
        confidence_level = "low"
        band_half = 18
    elif resume.parseability.status == "good" and len(jd.required_skills) >= 3:
        confidence_level = "high"
        band_half = 6
    else:
        confidence_level = "medium"
        band_half = 11

    final_score = (
        int(round(0.65 * baseline_score + 0.35 * ml_calibrated))
        if ml_calibrated is not None
        else baseline_score
    )
    confidence_band = (max(0, final_score - band_half), min(100, final_score + band_half))

    limitations = [
        "Internally estimated resume-to-JD compatibility only; NOT an official employer ATS score.",
        "Hiring systems, recruiter rules, and knockout questions differ by employer; this does not predict interview selection.",
        "Skills listed as 'not evidenced' simply were not found in the resume text — this is not proof the candidate lacks them.",
    ]
    if abstained:
        limitations.append(
            "Low-confidence / abstained estimate because resume extraction quality was too low or the JD was too short/ambiguous."
        )
    limitations.extend(jd.ambiguity_warnings)

    if abstained:
        summary = "Estimate abstained / low confidence due to insufficient parsed resume text or ambiguous job description."
    elif final_score >= 75:
        summary = f"Strong estimated alignment ({final_score}/100): {len(req_matched)}/{len(jd.required_skills)} required skills evidenced."
    elif final_score >= 50:
        summary = f"Partial estimated alignment ({final_score}/100): {len(req_matched)}/{len(jd.required_skills)} required skills evidenced; {len(req_not_evidenced)} not evidenced."
    else:
        summary = f"Weak estimated alignment ({final_score}/100): several core JD requirements are not evidenced in this resume."

    fp_raw = f"{resume.raw_text}|{jd.raw_text}|{engine.loaded_model_version}|{settings.taxonomy_version}"
    input_fingerprint = hashlib.sha256(fp_raw.encode("utf-8")).hexdigest()[:16]

    return MatchAnalysisResult(
        match_score=final_score,
        baseline_score=baseline_score,
        ml_calibrated_score=ml_calibrated,
        domain_compatibility_prob=domain_prob,
        score_type="estimated_resume_jd_match",
        confidence_level=confidence_level,
        confidence_band=confidence_band,
        abstained=abstained,
        one_line_summary=summary,
        components=components,
        weights_used=weights,
        lexical_signals={
            "tfidf_cosine": feats["tfidf_cosine"],
            "bm25_similarity": feats["bm25_similarity"],
        },
        model_version=engine.loaded_model_version,
        taxonomy_version=settings.taxonomy_version,
        input_fingerprint=input_fingerprint,
        limitations=limitations,
    )
