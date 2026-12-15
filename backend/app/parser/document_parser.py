from __future__ import annotations

import io
import re
from dataclasses import dataclass, field
from datetime import date
from typing import Any

import docx
import fitz  # PyMuPDF

from backend.app.core.config import settings
from backend.app.core.security import FileValidationError, sanitize_untrusted_text
from backend.app.nlp.taxonomy import default_taxonomy

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}")
URL_RE = re.compile(r"(?:https?://)?(?:www\.)?(?:github\.com|linkedin\.com)/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)?", re.I)

MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

DATE_RANGE_RE = re.compile(
    r"(?P<s_mon>(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?"
    r"(?P<s_year>(?:19|20)\d{2})\s*(?:[-–—]|to)\s*"
    r"(?P<end>(?:Present|Current|Now)|(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:19|20)\d{2})",
    re.IGNORECASE,
)

SECTION_ALIASES: dict[str, tuple[str, ...]] = {
    "summary": ("summary", "professional summary", "profile", "objective", "about me"),
    "experience": (
        "experience", "work experience", "professional experience",
        "employment history", "internships", "work history",
    ),
    "projects": ("projects", "academic projects", "personal projects", "key projects"),
    "education": ("education", "academic background", "qualifications"),
    "skills": ("skills", "technical skills", "core competencies", "technologies", "tools"),
    "certifications": ("certifications", "licenses", "certificates", "awards"),
}


@dataclass
class EvidenceSpan:
    text: str
    section: str
    start: int
    end: int


@dataclass
class DateInterval:
    raw: str
    start_year: int
    start_month: int
    end_year: int
    end_month: int
    is_contradictory: bool
    section: str


@dataclass
class ParseabilityDiagnostic:
    status: str  # "good" | "warning" | "poor"
    score: int   # 0-100 separate from Job Match Estimate
    extraction_success: bool
    page_count: int
    contact_extracted: dict[str, bool]
    sections_detected: list[str]
    layout_risks: list[str]
    anti_gaming_flags: list[str]
    issues: list[str]
    notes: list[str]


@dataclass
class ParsedResume:
    raw_text: str
    file_type: str
    contact: dict[str, str | None]
    sections: dict[str, str]
    section_spans: dict[str, tuple[int, int]]
    bullets: list[EvidenceSpan]
    skills_found: list[dict[str, Any]]
    dates: list[DateInterval]
    estimated_years_experience: float
    parseability: ParseabilityDiagnostic
    prompt_injection_flags: list[str] = field(default_factory=list)


def _extract_pdf(data: bytes) -> tuple[str, int, list[str], list[str]]:
    layout_risks: list[str] = []
    anti_gaming_flags: list[str] = []
    try:
        doc = fitz.open(stream=data, filetype="pdf")
    except Exception as exc:
        raise FileValidationError(f"Unable to open PDF (malformed or corrupt): {exc}") from exc

    with doc:
        if doc.is_encrypted:
            raise FileValidationError(
                "Encrypted or password-protected PDFs are not supported. Please upload an unlocked PDF."
            )
        page_count = len(doc)
        if page_count == 0:
            raise FileValidationError("PDF contains zero pages.")
        if page_count > settings.max_pdf_pages:
            raise FileValidationError(
                f"PDF has {page_count} pages, exceeding the limit of {settings.max_pdf_pages} pages."
            )

        page_texts: list[str] = []
        hidden_text_hits = 0
        multi_column_pages = 0

        for page in doc:
            text = page.get_text("text") or ""
            page_texts.append(text)

            # Inspect blocks & spans for hidden text (white-on-white or tiny font) and multi-column risks
            text_dict = page.get_text("dict")
            x_lefts: list[float] = []
            for block in text_dict.get("blocks", []):
                if block.get("type") != 0:
                    continue
                bbox = block.get("bbox", (0, 0, 0, 0))
                x_lefts.append(bbox[0])
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        span_text = (span.get("text") or "").strip()
                        if not span_text:
                            continue
                        color = span.get("color", 0)
                        font_size = span.get("size", 10.0)
                        # Pure white (0xFFFFFF) or near-white text or microscopic font (< 2pt)
                        if color >= 0xF5F5F5 or font_size < 2.0:
                            hidden_text_hits += 1

            # Heuristic multi-column check: significant blocks starting both left (<150) and right (>280)
            if any(x < 150 for x in x_lefts) and sum(1 for x in x_lefts if x > 280) >= 3:
                multi_column_pages += 1

        full_text = "\n".join(page_texts).strip()
        if len(full_text) < 20:
            layout_risks.append(
                "Selectable text is minimal or absent (possible scanned/image-only PDF)."
            )
        if multi_column_pages > 0:
            layout_risks.append(
                f"Multi-column or sidebar layout detected on {multi_column_pages} page(s); reading order risk."
            )
        if hidden_text_hits > 0:
            anti_gaming_flags.append(
                f"Potential hidden or invisible text detected ({hidden_text_hits} white/tiny text span(s))."
            )
        return full_text, page_count, layout_risks, anti_gaming_flags


def _extract_docx(data: bytes) -> tuple[str, int, list[str], list[str]]:
    layout_risks: list[str] = []
    anti_gaming_flags: list[str] = []
    try:
        document = docx.Document(io.BytesIO(data))
    except Exception as exc:
        raise FileValidationError(f"Unable to parse DOCX file: {exc}") from exc

    lines: list[str] = []
    for p in document.paragraphs:
        if p.text.strip():
            lines.append(p.text.strip())
        # Check for white-colored text runs inside DOCX
        for run in p.runs:
            if run.text.strip() and run.font.color and run.font.color.rgb:
                rgb_hex = str(run.font.color.rgb).upper()
                if rgb_hex in {"FFFFFF", "FEFEFE", "FDFDFD"}:
                    anti_gaming_flags.append("Potential hidden white text detected in DOCX run.")

    if document.tables:
        layout_risks.append(
            f"Document uses {len(document.tables)} table(s); complex tables can disrupt ATS reading order."
        )
        for table in document.tables:
            for row in table.rows:
                row_cells = [c.text.strip() for c in row.cells if c.text.strip()]
                if row_cells:
                    lines.append(" | ".join(row_cells))

    full_text = "\n".join(lines).strip()
    est_pages = max(1, (len(full_text) // 2500) + 1)
    return full_text, est_pages, layout_risks, anti_gaming_flags


def _extract_txt(data: bytes) -> tuple[str, int, list[str], list[str]]:
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        text = data.decode("latin-1", errors="replace")
    est_pages = max(1, (len(text) // 2500) + 1)
    return text.strip(), est_pages, [], []


def _parse_section_header(line: str) -> str | None:
    normalized = re.sub(r"[:\-–—|_#*]+", " ", line).strip().lower()
    if len(normalized) > 45:
        return None
    for canonical, aliases in SECTION_ALIASES.items():
        if normalized in aliases:
            return canonical
    return None


def _segment_sections(text: str) -> tuple[dict[str, str], dict[str, tuple[int, int]]]:
    sections: dict[str, list[str]] = {"header": []}
    spans: dict[str, list[int]] = {"header": [0, 0]}

    current = "header"
    offset = 0
    for raw_line in text.splitlines(keepends=True):
        stripped = raw_line.strip()
        detected = _parse_section_header(stripped) if stripped else None
        if detected:
            spans[current][1] = offset
            current = detected
            sections.setdefault(current, [])
            if current not in spans:
                spans[current] = [offset, offset + len(raw_line)]
        else:
            sections.setdefault(current, []).append(raw_line.rstrip("\r\n"))
            spans[current][1] = offset + len(raw_line)
        offset += len(raw_line)

    joined = {k: "\n".join(v).strip() for k, v in sections.items() if "\n".join(v).strip()}
    final_spans = {k: (v[0], v[1]) for k, v in spans.items() if k in joined}
    return joined, final_spans


def _extract_contact(text: str, header_text: str) -> dict[str, str | None]:
    search_zone = header_text if header_text else text[:600]
    email_m = EMAIL_RE.search(text)
    phone_m = PHONE_RE.search(text)
    url_m = URL_RE.search(text)

    name: str | None = None
    for line in search_zone.splitlines():
        cand = line.strip()
        if not cand or "@" in cand or "http" in cand.lower():
            continue
        if len(cand.split()) <= 6 and not _parse_section_header(cand):
            name = cand
            break

    return {
        "name": name,
        "email": email_m.group(0) if email_m else None,
        "phone": phone_m.group(0) if phone_m else None,
        "profile_url": url_m.group(0) if url_m else None,
    }


def _extract_bullets(text: str, sections: dict[str, str], section_spans: dict[str, tuple[int, int]]) -> list[EvidenceSpan]:
    bullets: list[EvidenceSpan] = []
    for sec_name, sec_text in sections.items():
        if sec_name in {"header"}:
            continue
        base_start = section_spans.get(sec_name, (0, 0))[0]
        cursor = 0
        for line in sec_text.splitlines():
            clean = line.strip()
            idx = text.find(clean, base_start + cursor)
            if idx == -1:
                idx = base_start + cursor
            if clean:
                bullet_clean = re.sub(r"^[\-\*\•\u2022\u25e6]+\s*", "", clean)
                if len(bullet_clean) >= 12:
                    bullets.append(
                        EvidenceSpan(
                            text=bullet_clean,
                            section=sec_name,
                            start=idx,
                            end=idx + len(clean),
                        )
                    )
            cursor += len(line) + 1
    return bullets


def _extract_dates_and_experience(sections: dict[str, str]) -> tuple[list[DateInterval], float]:
    today = date.today()
    intervals: list[DateInterval] = []
    exp_months = 0

    for sec_name in ("experience", "projects", "education"):
        sec_text = sections.get(sec_name, "")
        if not sec_text:
            continue
        for m in DATE_RANGE_RE.finditer(sec_text):
            s_mon_raw = (m.group("s_mon") or "").strip(" .").lower()
            s_mon = MONTH_MAP.get(s_mon_raw, 1)
            s_year = int(m.group("s_year"))

            end_raw = m.group("end").strip()
            if end_raw.lower() in {"present", "current", "now"}:
                e_year, e_mon = today.year, today.month
            else:
                parts = end_raw.replace(".", "").split()
                if len(parts) == 2:
                    e_mon = MONTH_MAP.get(parts[0].lower(), 12)
                    e_year = int(parts[1])
                else:
                    e_mon = 12
                    e_year = int(parts[-1])

            contradictory = (e_year, e_mon) < (s_year, s_mon) or s_year > today.year + 1
            intervals.append(
                DateInterval(
                    raw=m.group(0),
                    start_year=s_year,
                    start_month=s_mon,
                    end_year=e_year,
                    end_month=e_mon,
                    is_contradictory=contradictory,
                    section=sec_name,
                )
            )
            if sec_name == "experience" and not contradictory:
                months = max(1, (e_year - s_year) * 12 + (e_mon - s_mon) + 1)
                exp_months += min(months, 240)

    return intervals, round(exp_months / 12.0, 2)


def parse_resume_bytes(data: bytes, extension: str) -> ParsedResume:
    ext = extension.lower()
    if ext == ".pdf":
        raw_text, page_count, layout_risks, anti_gaming_flags = _extract_pdf(data)
    elif ext == ".docx":
        raw_text, page_count, layout_risks, anti_gaming_flags = _extract_docx(data)
    elif ext == ".txt":
        raw_text, page_count, layout_risks, anti_gaming_flags = _extract_txt(data)
    else:
        raise FileValidationError(f"Unsupported extension: {extension}")

    cleaned_text, injection_flags = sanitize_untrusted_text(raw_text)
    if injection_flags:
        anti_gaming_flags.append(
            f"Prompt-injection pattern detected in resume text ({len(injection_flags)} match(es)); treated strictly as untrusted data."
        )

    sections, section_spans = _segment_sections(cleaned_text)
    contact = _extract_contact(cleaned_text, sections.get("header", ""))
    bullets = _extract_bullets(cleaned_text, sections, section_spans)
    dates, est_years = _extract_dates_and_experience(sections)

    # Check for contradictory dates
    contradictory_dates = [d.raw for d in dates if d.is_contradictory]
    if contradictory_dates:
        anti_gaming_flags.append(
            f"Contradictory or future date range(s) detected: {', '.join(contradictory_dates[:3])}"
        )

    # Extract skills with section context and evidence strength
    skill_matches = default_taxonomy.extract_skills_with_spans(cleaned_text)
    skill_summary: dict[str, dict[str, Any]] = {}
    for sm in skill_matches:
        sec_found = "unknown"
        for s_name, (s_start, s_end) in section_spans.items():
            if s_start <= sm.start <= s_end:
                sec_found = s_name
                break

        # Contextual strength: skills evidenced in experience/projects outweigh bare skills-section dumps
        if sec_found in {"experience", "projects"}:
            strength = "evidenced_in_experience"
        elif sec_found in {"certifications", "education"}:
            strength = "evidenced_in_credentials"
        else:
            strength = "listed_only"

        existing = skill_summary.get(sm.skill_id)
        if not existing:
            skill_summary[sm.skill_id] = {
                "skill_id": sm.skill_id,
                "canonical_name": sm.canonical_name,
                "category": sm.category,
                "domain": sm.domain,
                "occurrences": 1,
                "sections": [sec_found],
                "evidence_strength": strength,
                "spans": [{"start": sm.start, "end": sm.end, "phrase": sm.matched_phrase, "section": sec_found}],
            }
        else:
            existing["occurrences"] += 1
            if sec_found not in existing["sections"]:
                existing["sections"].append(sec_found)
            if strength == "evidenced_in_experience":
                existing["evidence_strength"] = strength
            elif strength == "evidenced_in_credentials" and existing["evidence_strength"] == "listed_only":
                existing["evidence_strength"] = strength
            existing["spans"].append(
                {"start": sm.start, "end": sm.end, "phrase": sm.matched_phrase, "section": sec_found}
            )

    # Keyword stuffing heuristic: excessive repetition of the same skill token
    stuffed = [
        s["canonical_name"]
        for s in skill_summary.values()
        if s["occurrences"] >= 8
    ]
    if stuffed:
        anti_gaming_flags.append(
            f"Possible keyword stuffing (repeated 8+ times): {', '.join(stuffed[:5])}"
        )

    # Separate Resume Parseability score (0-100) — independent of job fit!
    parse_score = 100
    issues: list[str] = []
    extraction_success = len(cleaned_text.strip()) >= 40
    if not extraction_success:
        parse_score -= 60
        issues.append("Very little or no selectable text could be extracted.")

    contact_flags = {
        "name": bool(contact.get("name")),
        "email": bool(contact.get("email")),
        "phone": bool(contact.get("phone")),
    }
    if not contact_flags["email"]:
        parse_score -= 10
        issues.append("Email address not clearly detected.")
    if not contact_flags["name"]:
        parse_score -= 8
        issues.append("Candidate name header not clearly detected.")

    core_sections = [s for s in ("experience", "education", "skills") if s in sections]
    if len(core_sections) < 2:
        parse_score -= 18
        issues.append(
            f"Only {len(core_sections)} core section header(s) recognized (expected Experience, Education, Skills)."
        )
    if not dates:
        parse_score -= 10
        issues.append("No chronological date ranges recognized in experience/education.")
    if layout_risks:
        parse_score -= min(20, 10 * len(layout_risks))
        issues.extend(layout_risks)
    if anti_gaming_flags:
        parse_score -= min(15, 5 * len(anti_gaming_flags))

    parse_score = max(0, min(100, parse_score))
    if parse_score >= 80 and extraction_success:
        status = "good"
    elif parse_score >= 50 and extraction_success:
        status = "warning"
    else:
        status = "poor"

    parseability = ParseabilityDiagnostic(
        status=status,
        score=parse_score,
        extraction_success=extraction_success,
        page_count=page_count,
        contact_extracted=contact_flags,
        sections_detected=list(sections.keys()),
        layout_risks=layout_risks,
        anti_gaming_flags=anti_gaming_flags,
        issues=issues,
        notes=[
            "Parseability measures text/structure extraction quality only and is independent of Job Match Estimate.",
            "Does not certify compatibility with any proprietary commercial ATS parser.",
        ],
    )

    return ParsedResume(
        raw_text=cleaned_text,
        file_type=ext.lstrip("."),
        contact=contact,
        sections=sections,
        section_spans=section_spans,
        bullets=bullets,
        skills_found=list(skill_summary.values()),
        dates=dates,
        estimated_years_experience=est_years,
        parseability=parseability,
        prompt_injection_flags=injection_flags,
    )
