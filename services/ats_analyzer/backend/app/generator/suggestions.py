from __future__ import annotations

from dataclasses import dataclass

from backend.app.nlp.jd_parser import ParsedJD
from backend.app.parser.document_parser import ParsedResume
from backend.app.scoring.match_scorer import MatchAnalysisResult


@dataclass
class RecommendationItem:
    id: str
    priority: str  # "high" | "medium" | "low"
    category: str
    title: str
    reason: str
    evidence_source: str
    safe_to_apply: bool
    requires_user_confirmation: bool
    suggested_action: str


@dataclass
class SuggestionsBundle:
    recommendations: list[RecommendationItem]
    skills_to_develop_or_confirm: list[dict[str, str]]
    policy_note: str


def generate_recommendations(
    resume: ParsedResume,
    jd: ParsedJD,
    analysis: MatchAnalysisResult,
) -> SuggestionsBundle:
    recs: list[RecommendationItem] = []
    skills_to_confirm: list[dict[str, str]] = []
    idx = 1

    resume_skill_map = {s["canonical_name"]: s for s in resume.skills_found}

    # 1. Parseability / readability fixes (safe structural improvements)
    for issue in resume.parseability.issues[:4]:
        recs.append(
            RecommendationItem(
                id=f"rec-{idx}",
                priority="high",
                category="parseability",
                title="Fix document readability / extraction issue",
                reason=issue,
                evidence_source="Resume Parseability Diagnostic",
                safe_to_apply=True,
                requires_user_confirmation=False,
                suggested_action="Use the clean single-column ATS-readable export template with standard section headers.",
            )
        )
        idx += 1

    # 2. Skills listed only in Skills section without Experience/Project evidence
    listed_only_req = [
        sk
        for sk in jd.required_skills
        if sk in resume_skill_map and resume_skill_map[sk]["evidence_strength"] == "listed_only"
    ]
    if listed_only_req:
        recs.append(
            RecommendationItem(
                id=f"rec-{idx}",
                priority="high",
                category="evidence_strength",
                title=f"Add contextual evidence for: {', '.join(listed_only_req[:5])}",
                reason="These required JD skills appear in your Skills list, but are not yet demonstrated inside Experience or Project bullets.",
                evidence_source="Resume Skills section vs JD Required Qualifications",
                safe_to_apply=False,
                requires_user_confirmation=True,
                suggested_action="If you used these tools in an existing role or project, add a truthful bullet describing what you built and the outcome.",
            )
        )
        idx += 1

    # 3. Missing / not-evidenced required & preferred skills -> put in Skills to Confirm panel, NEVER auto-inject!
    req_comp = next((c for c in analysis.components if c.name == "required_skills"), None)
    if req_comp and req_comp.not_evidenced:
        for sk in req_comp.not_evidenced:
            skills_to_confirm.append(
                {
                    "skill": sk,
                    "requirement_type": "required",
                    "status": "not_evidenced_in_resume",
                    "guidance": "Only confirm this skill if you genuinely have hands-on experience with it.",
                }
            )
        recs.append(
            RecommendationItem(
                id=f"rec-{idx}",
                priority="high",
                category="required_skills_gap",
                title=f"Review {len(req_comp.not_evidenced)} required JD skill(s) not evidenced in resume",
                reason=f"Not found in resume text: {', '.join(req_comp.not_evidenced[:6])}. Absence in text does not prove lack of skill.",
                evidence_source="JD Required Qualifications",
                safe_to_apply=False,
                requires_user_confirmation=True,
                suggested_action="Confirm any skills you genuinely possess in the 'Skills to Develop / Confirm' panel before regenerating.",
            )
        )
        idx += 1

    pref_comp = next((c for c in analysis.components if c.name == "preferred_qualifications"), None)
    if pref_comp and pref_comp.not_evidenced:
        for sk in pref_comp.not_evidenced:
            skills_to_confirm.append(
                {
                    "skill": sk,
                    "requirement_type": "preferred",
                    "status": "not_evidenced_in_resume",
                    "guidance": "Optional/preferred by JD. Confirm only if truthful.",
                }
            )
        recs.append(
            RecommendationItem(
                id=f"rec-{idx}",
                priority="medium",
                category="preferred_skills_gap",
                title=f"Consider evidencing preferred skill(s): {', '.join(pref_comp.not_evidenced[:5])}",
                reason="Listed as preferred/nice-to-have in the job description.",
                evidence_source="JD Preferred Qualifications",
                safe_to_apply=False,
                requires_user_confirmation=True,
                suggested_action="Add truthful project or coursework context only if you have real experience with these tools.",
            )
        )
        idx += 1

    # 4. Impact & measurable outcomes
    imp_comp = next((c for c in analysis.components if c.name == "evidence_and_impact"), None)
    if imp_comp and imp_comp.max_score > 0 and (imp_comp.score / imp_comp.max_score) < 0.7:
        recs.append(
            RecommendationItem(
                id=f"rec-{idx}",
                priority="medium",
                category="impact_clarity",
                title="Clarify concrete deliverables and truthful outcomes in Experience/Projects",
                reason="Few bullets currently highlight measurable deliverables, scale, reliability, or clear outcomes.",
                evidence_source="Resume Experience/Projects bullets",
                safe_to_apply=False,
                requires_user_confirmation=True,
                suggested_action="Reword existing bullets to highlight real scope or verified metrics without inventing numbers.",
            )
        )
        idx += 1

    # 5. Safe summary alignment (only from verified existing skills)
    if req_comp and req_comp.matched:
        recs.append(
            RecommendationItem(
                id=f"rec-{idx}",
                priority="low",
                category="summary_positioning",
                title="Foreground verified matching skills in your Summary",
                reason=f"Your resume already evidences {', '.join(req_comp.matched[:5])}, which directly match the JD.",
                evidence_source="Verified Resume Skills & Experience",
                safe_to_apply=True,
                requires_user_confirmation=True,
                suggested_action="Highlight these already-verified skills cleanly in the top summary line when regenerating.",
            )
        )

    return SuggestionsBundle(
        recommendations=recs,
        skills_to_develop_or_confirm=skills_to_confirm,
        policy_note=(
            "The system never invents skills, metrics, employers, dates, or degrees. "
            "Unsupported JD skills are listed separately for your explicit confirmation."
        ),
    )
