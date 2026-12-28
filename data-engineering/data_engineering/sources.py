"""Independent, optional source connectors with no implicit network activity."""
import csv
import json
import os
from itertools import islice
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


class SourceError(RuntimeError):
    pass


class TransientSourceError(SourceError):
    pass


def load_file(path):
    path = Path(path)
    with path.open(encoding="utf-8-sig", newline="") as handle:
        if path.suffix.lower() == ".csv":
            return list(csv.DictReader(handle))
        if path.suffix.lower() == ".json":
            payload = json.load(handle)
            if isinstance(payload, list):
                return payload
            if isinstance(payload, dict) and isinstance(payload.get("jobs"), list):
                return payload["jobs"]
            raise SourceError("JSON must contain a list or a jobs list")
    raise SourceError("Only CSV and JSON imports are supported")


def iter_file(path):
    """Yield CSV/JSONL rows incrementally. JSON arrays are loaded as a single JSON document."""
    path = Path(path)
    if path.suffix.lower() == ".csv":
        with path.open(encoding="utf-8-sig", newline="") as handle:
            yield from csv.DictReader(handle)
        return
    if path.suffix.lower() in {".jsonl", ".ndjson"}:
        with path.open(encoding="utf-8") as handle:
            for line_number, line in enumerate(handle, 1):
                if line.strip():
                    try:
                        yield json.loads(line)
                    except json.JSONDecodeError as exc:
                        raise SourceError(f"invalid JSONL at line {line_number}") from exc
        return
    yield from load_file(path)


def get_json(url, timeout=15):
    from .retry import retry
    request = Request(url, headers={"User-Agent": "JobMasterDataEngineering/0.1"})
    def fetch():
        try:
            with urlopen(request, timeout=timeout) as response:
                return json.loads(response.read().decode("utf-8"))
        except HTTPError as exc:
            error = TransientSourceError if exc.code == 429 or exc.code >= 500 else SourceError
            raise error(f"source returned HTTP {exc.code}") from exc
        except (URLError, TimeoutError) as exc:
            raise TransientSourceError("source connection failed") from exc
        except json.JSONDecodeError as exc:
            raise SourceError("source returned invalid JSON") from exc
    return retry(fetch, retry_on=(TransientSourceError,))


def greenhouse(board_token, *, timeout=15):
    if not board_token:
        raise SourceError("Greenhouse board token is required")
    root = f"https://boards-api.greenhouse.io/v1/boards/{board_token}"
    board = get_json(root, timeout)
    payload = get_json(f"{root}/jobs?content=true", timeout)
    organization = board.get("name") or board_token
    return [{**item, "organization": organization} for item in payload.get("jobs", [])]


def lever(site, *, timeout=15):
    if not site:
        raise SourceError("Lever site name is required")
    payload = get_json(f"https://api.lever.co/v0/postings/{site}?mode=json", timeout)
    records = []
    for item in payload if isinstance(payload, list) else []:
        categories = item.get("categories") or {}
        records.append({"id": item.get("id"), "title": item.get("text"), "organization": site,
            "location": categories.get("location"), "description": item.get("descriptionPlain") or item.get("description"),
            "hostedUrl": item.get("hostedUrl"), "createdAt": item.get("createdAt")})
    return records


def adzuna(app_id=None, app_key=None, *, country="in", what=None, where=None, page=1, results_per_page=50, timeout=15):
    """Fetch one documented Adzuna page; callers control pagination and rate."""
    from urllib.parse import urlencode
    app_id = app_id or os.getenv("ADZUNA_APP_ID")
    app_key = app_key or os.getenv("ADZUNA_APP_KEY")
    if not app_id or not app_key:
        raise SourceError("ADZUNA_APP_ID and ADZUNA_APP_KEY are required")
    params = {"app_id": app_id, "app_key": app_key, "results_per_page": results_per_page}
    if what:
        params["what"] = what
    if where:
        params["where"] = where
    payload = get_json(f"https://api.adzuna.com/v1/api/jobs/{country}/search/{int(page)}?{urlencode(params)}", timeout)
    records = []
    for item in payload.get("results", []):
        records.append({"id": item.get("id"), "title": item.get("title"),
            "organization": (item.get("company") or {}).get("display_name"),
            "location": (item.get("location") or {}).get("display_name"), "description": item.get("description"),
            "applicationUrl": item.get("redirect_url"), "postedAt": item.get("created"),
            "salary": {"minimum": item.get("salary_min"), "maximum": item.get("salary_max")},
            "category": (item.get("category") or {}).get("label")})
    return records


def iter_adzuna(app_id=None, app_key=None, *, country="in", what=None, where=None,
                pages=1, results_per_page=50, timeout=15):
    """Yield a bounded set of Adzuna result pages, stopping when a page is short."""
    if pages < 1:
        raise ValueError("pages must be at least 1")
    for page in range(1, pages + 1):
        results = adzuna(app_id, app_key, country=country, what=what, where=where,
                         page=page, results_per_page=results_per_page, timeout=timeout)
        yield from results
        if len(results) < results_per_page:
            break
