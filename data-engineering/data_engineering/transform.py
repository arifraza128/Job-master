"""Deterministic source mapping and normalization."""
import hashlib
import html
import re
from datetime import datetime, timezone
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from uuid import uuid5, NAMESPACE_URL
from numbers import Real

from .models import Opportunity

SKILL_ALIASES = {"k8s": "Kubernetes", "gcp": "Google Cloud Platform", "aws": "Amazon Web Services"}
TRACKING_KEYS = {"fbclid", "gclid", "mc_cid", "mc_eid"}


def parse_datetime(value):
    if not value:
        return None
    if isinstance(value, datetime):
        result = value
    elif isinstance(value, Real) and not isinstance(value, bool):
        # Lever's public postings API returns createdAt as Unix milliseconds.
        result = datetime.fromtimestamp(float(value) / 1000, tz=timezone.utc)
    else:
        try:
            result = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        except ValueError:
            return None
    return result.replace(tzinfo=timezone.utc) if result.tzinfo is None else result.astimezone(timezone.utc)


def normalize_url(url):
    if not url:
        return None
    parts = urlsplit(str(url).strip())
    query = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
             if not k.lower().startswith("utm_") and k.lower() not in TRACKING_KEYS]
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path.rstrip("/"), urlencode(query), ""))


def normalize_skills(skills):
    if isinstance(skills, str):
        skills = re.split(r"[,;|]", skills)
    return list(dict.fromkeys(SKILL_ALIASES.get(x.strip().lower(), x.strip()) for x in (skills or []) if x and x.strip()))


def clean_text(text):
    text = re.sub(r"<[^>]*>", " ", html.unescape(str(text or "")))
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\s]+", " ", text).strip()


def from_source(raw, source_id, source_name, category="job", mapping=None, skill_taxonomy=None):
    mapping = mapping or {}
    def val(key, *aliases):
        mapped = mapping.get(key)
        if isinstance(mapped, dict):
            return {target: raw[source] for target, source in mapped.items()
                    if source in raw and raw[source] not in (None, "")}
        if isinstance(mapped, (list, tuple)):
            values = [raw[name] for name in mapped if name in raw and raw[name] not in (None, "")]
            if values:
                return "\n".join(str(value) for value in values)
        candidates = (mapped, key, *aliases)
        return next((raw[x] for x in candidates if x and x in raw and raw[x] not in (None, "")), None)
    source_key = str(val("sourceOpportunityId", "id", "job_id") or "")
    title = clean_text(val("title", "text", "name"))
    org = clean_text(val("organization", "company", "company_name") or source_name)
    url = normalize_url(val("applicationUrl", "hostedUrl", "absolute_url", "applyUrl", "apply_url", "redirect_url", "url"))
    canonical = url or f"source:{source_id}:{source_key}"
    oid = str(uuid5(NAMESPACE_URL, f"{source_id}:{canonical}"))
    desc = clean_text(val("description", "content", "descriptionPlain"))
    location = val("location", "location.name", "locationName")
    if isinstance(location, dict):
        location = location.get("name") or location.get("city")
    raw_mode = val("workMode", "work_mode", "workplace_type", "workplaceType")
    if raw_mode is None and val("telecommuting") is not None:
        remote = str(val("telecommuting")).strip().lower() in {"1", "true", "yes", "y"}
        raw_mode = "remote" if remote else "unspecified"
    mode = str(raw_mode or "unspecified").lower().replace("-", "_").replace(" ", "_")
    mode = {"on_site": "onsite", "in_person": "onsite", "onsite": "onsite", "remote": "remote",
            "hybrid": "hybrid", "unspecified": "unspecified"}.get(mode, "unspecified")
    required_raw = val("requiredSkills", "skills")
    preferred_raw = val("preferredSkills")
    required_skills, required_mapping = skill_taxonomy.normalize_list(required_raw) if skill_taxonomy else (normalize_skills(required_raw), [])
    preferred_skills, preferred_mapping = skill_taxonomy.normalize_list(preferred_raw) if skill_taxonomy else (normalize_skills(preferred_raw), [])
    source_metadata = dict(raw.get("sourceMetadata") or {}) if isinstance(raw.get("sourceMetadata"), dict) else {}
    for field in ("ats", "yc_batch"):
        if raw.get(field) not in (None, ""):
            source_metadata[field] = raw[field]
    if skill_taxonomy:
        source_metadata["skillNormalization"] = {"required": required_mapping, "preferred": preferred_mapping}
    if "fraudulent" in raw:
        # Preserve this dataset label for research; it is not a URL-risk prediction.
        source_metadata.update({"researchLabel": raw["fraudulent"], "labelType": "job_description_fraud_dataset",
            "department": raw.get("department"), "industry": raw.get("industry"), "function": raw.get("function"),
            "hasCompanyLogo": raw.get("has_company_logo"), "hasScreeningQuestions": raw.get("has_questions")})
    raw_is_synthetic = raw.get("isSynthetic", False)
    is_synthetic = raw_is_synthetic if isinstance(raw_is_synthetic, bool) else str(raw_is_synthetic).strip().lower() in {"1", "true", "yes"}
    return Opportunity(opportunityId=str(raw.get("opportunityId") or oid),
        sourceOpportunityId=source_key or oid, sourceId=str(raw.get("sourceId") or source_id),
        sourceName=str(raw.get("sourceName") or source_name), sourceCategory=str(raw.get("sourceCategory") or category),
        title=title, organization=clean_text(raw.get("organization") or org),
        description=desc, category=str(raw.get("category") or category), location=clean_text(location) or None,
        country=val("country"), workMode=mode,
        requiredSkills=required_skills,
        preferredSkills=preferred_skills, applicationUrl=url,
        canonicalUrl=raw.get("canonicalUrl") or canonical, sourceUrl=raw.get("sourceUrl") or url,
        postedAt=parse_datetime(val("postedAt", "updated_at", "createdAt")),
        applicationDeadline=parse_datetime(val("applicationDeadline", "application_deadline", "deadline")),
        employmentType=val("employmentType", "employment_type"), experienceLevel=val("experienceLevel", "required_experience"),
        education=val("education", "required_education"), eligibility=raw.get("eligibility"), subCategory=val("subCategory"),
        currency=raw.get("currency"), status=raw.get("status", "active"),
        salary=(val("salary", "salary_range") if isinstance(val("salary", "salary_range"), dict)
                else {"raw": val("salary", "salary_range")} if val("salary", "salary_range") else None),
        isSynthetic=is_synthetic, dataEnvironment=str(raw.get("dataEnvironment") or ("test" if is_synthetic else "production")),
        linkRiskScore=raw.get("linkRiskScore"),
        sourceMetadata=source_metadata)


def content_fingerprint(o: Opportunity):
    payload = "|".join((o.organization.lower().strip(), o.title.lower().strip(), (o.location or "").lower().strip(),
                       re.sub(r"\W+", " ", o.description.lower())[:1000]))
    return hashlib.sha256(payload.encode()).hexdigest()
