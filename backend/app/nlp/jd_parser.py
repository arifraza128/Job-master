from __future__ import annotations

import re
from dataclasses import dataclass, field

from backend.app.core.config import settings
from backend.app.core.security import sanitize_untrusted_text
from backend.app.nlp.taxonomy import default_taxonomy

YEARS_RE = re.compile(r"(\d{1,2})\s*(?:\+|to\s*\d{1,2})?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:relevant\s+|professional\s+)?(?:experience|exp)", re.I)

REQUIRED_HEADER_RE = re.compile(
    r"^(?:required|must[\s-]have|minimum|basic|core)\s+(?:qualifications?|skills?|requirements?)",
    re.I,
)
PREFERRED_HEADER_RE = re.compile(
    r"^(?:preferred|nice[\s-]to[\s-]have|bonus|desired|optional|plus)\s*(?:qualifications?|skills?|requirements?)?",
    re.I,
)
RESPONSIBILITY_HEADER_RE = re.compile(
    r"^(?:key\s+)?(?:responsibilities|what\s+you(?:'ll|\s+will)\s+do|duties|role\s+responsibilities)",
    re.I,
)

DEGREE_RE = re.compile(
    r"\b(?:bachelor(?:'s)?|b\.?s\.?|b\.?tech|b\.?e\.?|master(?:'s)?|m\.?s\.?|m\.?tech|ph\.?d\.?|doctorate|degree\s+in\s+[A-Za-z\s]+)\b",
    re.I,
)

SENIORITY_PATTERNS = [
    ("intern", re.compile(r"\b(?:intern|internship|co-op)\b", re.I)),
    ("entry", re.compile(r"\b(?:fresher|entry[\s-]level|junior|graduate|new\s+grad)\b", re.I)),
    ("mid", re.compile(r"\b(?:mid[\s-]level|software\s+engineer\s+ii|engineer\s+ii)\b", re.I)),
    ("senior", re.compile(r"\b(?:senior|sr\.?|lead|staff|principal)\b", re.I)),
    ("manager", re.compile(r"\b(?:manager|director|head\s+of|vp)\b", re.I)),
]


@dataclass
class ParsedJD:
    raw_text: str
    title: str | None
    seniority_level: str | None
    required_years_experience: float | None
    required_skills: list[str]
    preferred_skills: list[str]
    responsibilities: list[str]
    education_requirements: list[str]
    domains: list[str]
    is_too_short_or_ambiguous: bool
    ambiguity_warnings: list[str] = field(default_factory=list)
    prompt_injection_flags: list[str] = field(default_factory=list)


def parse_job_description(raw_text: str) -> ParsedJD:
    cleaned, injection_flags = sanitize_untrusted_text(raw_text.strip())
    ambiguity_warnings: list[str] = []

    if len(cleaned) < settings.min_jd_chars:
        ambiguity_warnings.append(
            f"Job description is very short ({len(cleaned)} chars); match estimate confidence is low."
        )

    lines = [ln.strip() for ln in cleaned.splitlines() if ln.strip()]
    title = lines[0][:120] if lines else None

    # Detect seniority
    seniority: str | None = None
    title_and_head = "\n".join(lines[:5])
    for level, pat in SENIORITY_PATTERNS:
        if pat.search(title_and_head):
            seniority = level
            break

    # Detect required years
    years_matches = [int(m.group(1)) for m in YEARS_RE.finditer(cleaned)]
    required_years = float(min(years_matches)) if years_matches else None

    # Segment JD into required, preferred, and responsibilities buckets
    req_lines: list[str] = []
    pref_lines: list[str] = []
    resp_lines: list[str] = []
    current_bucket = "general"

    for line in lines:
        clean_header = re.sub(r"[:\-–—*#]+", "", line).strip()
        if REQUIRED_HEADER_RE.match(clean_header):
            current_bucket = "required"
            continue
        if PREFERRED_HEADER_RE.match(clean_header):
            current_bucket = "preferred"
            continue
        if RESPONSIBILITY_HEADER_RE.match(clean_header):
            current_bucket = "responsibilities"
            continue

        # Inline hints inside lines
        lower = line.lower()
        if any(k in lower for k in ("nice to have", "preferred:", "bonus:", "optional:")):
            pref_lines.append(line)
        elif current_bucket == "required":
            req_lines.append(line)
        elif current_bucket == "preferred":
            pref_lines.append(line)
        elif current_bucket == "responsibilities":
            resp_lines.append(re.sub(r"^[\-\*\•\u2022]+\s*", "", line))
        else:
            req_lines.append(line)

    req_text = "\n".join(req_lines)
    pref_text = "\n".join(pref_lines)

    req_skill_spans = default_taxonomy.extract_skills_with_spans(req_text)
    pref_skill_spans = default_taxonomy.extract_skills_with_spans(pref_text)

    required_skills: list[str] = []
    seen_req: set[str] = set()
    domains_set: set[str] = set()

    for sm in req_skill_spans:
        domains_set.add(sm.domain)
        if sm.canonical_name not in seen_req:
            seen_req.add(sm.canonical_name)
            required_skills.append(sm.canonical_name)

    preferred_skills: list[str] = []
    seen_pref: set[str] = set()
    for sm in pref_skill_spans:
        domains_set.add(sm.domain)
        if sm.canonical_name not in seen_req and sm.canonical_name not in seen_pref:
            seen_pref.add(sm.canonical_name)
            preferred_skills.append(sm.canonical_name)

    # Also check responsibilities for skills if required section was not explicitly labeled
    if not required_skills:
        all_spans = default_taxonomy.extract_skills_with_spans(cleaned)
        for sm in all_spans:
            domains_set.add(sm.domain)
            if sm.canonical_name not in seen_req:
                seen_req.add(sm.canonical_name)
                required_skills.append(sm.canonical_name)
        if required_skills:
            ambiguity_warnings.append(
                "JD did not clearly separate Required vs Preferred skills; detected skills were treated as required."
            )

    education_requirements = sorted({m.group(0).strip() for m in DEGREE_RE.finditer(cleaned)})

    if not required_skills and not resp_lines:
        ambiguity_warnings.append(
            "No structured skills or responsibilities could be extracted from the JD."
        )

    is_too_short_or_ambiguous = (
        len(cleaned) < settings.min_jd_chars
        or (len(required_skills) == 0 and len(resp_lines) == 0)
    )

    return ParsedJD(
        raw_text=cleaned,
        title=title,
        seniority_level=seniority,
        required_years_experience=required_years,
        required_skills=required_skills,
        preferred_skills=preferred_skills,
        responsibilities=[r for r in resp_lines if len(r) >= 12],
        education_requirements=education_requirements,
        domains=sorted(domains_set),
        is_too_short_or_ambiguous=is_too_short_or_ambiguous,
        ambiguity_warnings=ambiguity_warnings,
        prompt_injection_flags=injection_flags,
    )
