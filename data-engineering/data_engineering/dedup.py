"""Idempotent layered duplicate detection for a bounded pipeline batch."""
from .transform import content_fingerprint, normalize_url


def deduplicate(records):
    accepted, rejected, seen_source, seen_url, seen_content = [], [], set(), set(), set()
    for record in records:
        source_key = (record.sourceId, record.sourceOpportunityId)
        url_key = normalize_url(record.canonicalUrl) if record.canonicalUrl else None
        fingerprint = content_fingerprint(record)
        if source_key in seen_source or (url_key and url_key in seen_url) or fingerprint in seen_content:
            rejected.append((record, "duplicate"))
            continue
        seen_source.add(source_key)
        if url_key:
            seen_url.add(url_key)
        seen_content.add(fingerprint)
        accepted.append(record)
    return accepted, rejected
