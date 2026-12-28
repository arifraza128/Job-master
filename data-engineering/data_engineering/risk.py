"""Conservative link-risk policy. No model is bundled or inferred to exist."""
from .models import LinkRiskStatus


def classify_prediction(label=None, confidence=None, *, risky_threshold=0.7):
    if label is None or confidence is None:
        return LinkRiskStatus.UNVERIFIED
    try:
        confidence = float(confidence)
    except (TypeError, ValueError):
        return LinkRiskStatus.MANUAL_REVIEW
    if not 0 <= confidence <= 1:
        return LinkRiskStatus.MANUAL_REVIEW
    if str(label).lower() in {"fraud", "fraudulent", "risky", "scam", "1", "true"} and confidence >= risky_threshold:
        return LinkRiskStatus.POTENTIALLY_RISKY
    return LinkRiskStatus.NO_RISK_DETECTED


def eligible_for_publication(record):
    get = record.get if isinstance(record, dict) else lambda key, default=None: getattr(record, key, default)
    return (not get("isSynthetic", False) and get("dataEnvironment", "production") == "production"
            and get("linkRiskStatus") == LinkRiskStatus.NO_RISK_DETECTED)
