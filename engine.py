import ipaddress
import json
import re
import socket
from urllib.parse import urlparse

import pandas as pd
import requests
from bs4 import BeautifulSoup

FEATURE_COLS = [
    "url_length",
    "domain_length",
    "path_length",
    "num_dots",
    "num_hyphens",
    "num_underscores",
    "num_slash",
    "num_question",
    "num_equal",
    "num_at",
    "num_ampersand",
    "has_ip",
]

_IP_REGEX = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")


def extract_url_features(url: str) -> dict:
    url = str(url)
    domain = ""
    path = ""

    try:
        parsed = urlparse(url if url.startswith(("http://", "https://")) else "http://" + url)
        domain = parsed.netloc
        path = parsed.path
    except ValueError:
        pass

    return {
        "url_length": len(url),
        "domain_length": len(domain),
        "path_length": len(path),
        "num_dots": url.count("."),
        "num_hyphens": url.count("-"),
        "num_underscores": url.count("_"),
        "num_slash": url.count("/"),
        "num_question": url.count("?"),
        "num_equal": url.count("="),
        "num_at": url.count("@"),
        "num_ampersand": url.count("&"),
        "has_ip": 1 if _IP_REGEX.search(domain) else 0,
    }


class SecureURLFetcher:
    def __init__(self, timeout: int = 8, max_size: int = 1024 * 1024):
        self.timeout = timeout
        self.max_size = max_size
        self.allowed_schemes = ("http", "https")
        self.headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
        }

    def is_safe_url(self, url: str):
        try:
            parsed = urlparse(url)
            if parsed.scheme not in self.allowed_schemes:
                return False, "Unsupported scheme (only HTTP/HTTPS allowed)."

            hostname = parsed.hostname
            if not hostname:
                return False, "No valid hostname found."

            ip = socket.gethostbyname(hostname)
            ip_obj = ipaddress.ip_address(ip)

            if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_multicast:
                return False, f"SSRF attempt blocked. Resolved to private/restricted IP: {ip}"

            return True, ip
        except socket.gaierror:
            return False, "DNS resolution failed."
        except Exception as e:
            return False, f"URL validation error: {e}"

    def fetch_text(self, url: str) -> dict:
        is_safe, msg = self.is_safe_url(url)
        if not is_safe:
            return {"status": "error", "message": msg, "text": "", "domain": urlparse(url).netloc}

        try:
            response = requests.get(
                url,
                headers=self.headers,
                timeout=self.timeout,
                stream=True,
                allow_redirects=True,
            )

            content_type = response.headers.get("Content-Type", "").lower()
            if "text/html" not in content_type and "text/plain" not in content_type:
                return {
                    "status": "error",
                    "message": f"Unsupported content type: {content_type}",
                    "text": "",
                    "domain": urlparse(url).netloc,
                }

            content = b""
            for chunk in response.iter_content(chunk_size=8192):
                content += chunk
                if len(content) > self.max_size:
                    return {
                        "status": "error",
                        "message": "Response too large (exceeds 1MB).",
                        "text": "",
                        "domain": urlparse(url).netloc,
                    }

            soup = BeautifulSoup(content, "html.parser")

            # Extract structured JobPosting JSON-LD before removing script tags
            structured = self._extract_job_jsonld(soup)

            # Extract page title & meta description
            og_title = soup.find("meta", property="og:title")
            title_tag = soup.find("title")
            h1_tag = soup.find("h1")
            page_title = (
                structured.get("title")
                or (h1_tag.get_text(" ", strip=True) if h1_tag else "")
                or (og_title.get("content").strip() if og_title and og_title.get("content") else "")
                or (title_tag.get_text(" ", strip=True) if title_tag else "")
            )

            meta_desc_tag = (
                soup.find("meta", attrs={"name": "description"})
                or soup.find("meta", property="og:description")
            )
            meta_description = (
                meta_desc_tag.get("content").strip()
                if meta_desc_tag and meta_desc_tag.get("content")
                else ""
            )

            for tag in soup(["script", "style", "noscript", "svg", "iframe"]):
                tag.decompose()

            # Flat text for ML model (keep full page text for consistent scoring)
            text = soup.get_text(separator=" ", strip=True)

            # Extract readable headings
            headings = []
            for h in soup.find_all(["h1", "h2", "h3"]):
                h_text = re.sub(r"\s+", " ", h.get_text(" ", strip=True))
                if h_text and len(h_text) > 2 and h_text not in headings:
                    headings.append(h_text[:160])
                if len(headings) >= 10:
                    break

            # Build structured sections & metadata from main content
            if structured.get("description"):
                content_root = BeautifulSoup(structured["description"], "html.parser")
            else:
                # Clone main content area and remove nav/footer/header/form clutter
                main_container = soup.find("main") or soup.find("article") or soup.body or soup
                content_root = BeautifulSoup(str(main_container), "html.parser")
                for noise in content_root(["nav", "footer", "aside", "form", "button"]):
                    noise.decompose()

            parsed_meta, sections, readable_text = self._extract_structured_content(
                content_root, page_title
            )

            # Merge JSON-LD metadata with HTML/text-extracted metadata
            company = structured.get("company") or parsed_meta.get("company")
            location = structured.get("location") or parsed_meta.get("location")
            employment_type = structured.get("employment_type") or parsed_meta.get("employment_type")
            salary = structured.get("salary") or parsed_meta.get("salary")
            duration = parsed_meta.get("duration")
            experience = parsed_meta.get("experience")
            contact_emails = sorted(set(re.findall(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)))[:5]

            extracted_data = {
                "title": page_title or None,
                "company": company or None,
                "location": location or None,
                "employment_type": employment_type or None,
                "salary": salary or None,
                "duration": duration or None,
                "experience": experience or None,
                "contact_emails": contact_emails,
                "meta_description": meta_description or None,
                "headings": headings,
                "sections": sections[:12],
                "job_description": readable_text[:8000] if readable_text else "",
                "char_count": len(readable_text),
            }

            return {
                "status": "success",
                "message": "Page fetched and parsed successfully.",
                "text": text,
                "domain": urlparse(url).netloc,
                "extracted_data": extracted_data,
            }
        except requests.exceptions.Timeout:
            return {"status": "error", "message": "Network timeout.", "text": "", "domain": urlparse(url).netloc}
        except Exception as e:
            return {"status": "error", "message": f"Fetch error: {e}", "text": "", "domain": urlparse(url).netloc}

    @staticmethod
    def _clean_readable_text(raw: str) -> str:
        lines = [re.sub(r"[ \t]+", " ", line).strip() for line in raw.splitlines()]
        lines = [line for line in lines if line]
        return "\n".join(lines)

    @classmethod
    def _extract_structured_content(cls, root: BeautifulSoup, page_title: str = ""):
        meta: dict = {}
        sections: list[dict] = []

        label_map = {
            "company": "company",
            "organization": "company",
            "employer": "company",
            "hiring organization": "company",
            "location": "location",
            "work location": "location",
            "job location": "location",
            "internship type": "employment_type",
            "job type": "employment_type",
            "employment type": "employment_type",
            "work type": "employment_type",
            "mode": "employment_type",
            "stipend": "salary",
            "salary": "salary",
            "compensation": "salary",
            "ctc": "salary",
            "pay": "salary",
            "package": "salary",
            "duration": "duration",
            "experience": "experience",
            "experience required": "experience",
        }

        def try_parse_meta(line: str) -> bool:
            # Match "Label: Value" patterns
            m = re.match(r"^[^\w]*([A-Za-z][A-Za-z /&-]{1,28})\s*:\s*(.+)$", line)
            if not m:
                return False
            key = re.sub(r"\s+", " ", m.group(1)).strip().lower()
            val = m.group(2).strip()
            if key in label_map and val and len(val) <= 120:
                field = label_map[key]
                if not meta.get(field):
                    meta[field] = val
                return True
            return False

        def get_or_create_section(heading: str) -> dict:
            clean_h = re.sub(r"\s+", " ", heading).strip()
            if sections and sections[-1]["heading"].lower() == clean_h.lower():
                return sections[-1]
            sec = {"heading": clean_h, "paragraphs": [], "bullets": []}
            sections.append(sec)
            return sec

        current_section: dict | None = None
        seen_texts: set[str] = set()
        title_norm = re.sub(r"\s+", " ", page_title or "").strip().lower()

        # Walk semantic block elements in document order
        for elem in root.find_all(["h1", "h2", "h3", "h4", "p", "ul", "ol", "dl"]):
            # Skip nested lists/paragraphs inside already-processed containers
            if elem.name == "p" and elem.find_parent(["li", "ul", "ol"]):
                continue
            if elem.name in ("ul", "ol") and elem.find_parent(["ul", "ol"]):
                continue

            if elem.name in ("h1", "h2", "h3", "h4"):
                h_text = re.sub(r"\s+", " ", elem.get_text(" ", strip=True))
                if not h_text or len(h_text) > 140:
                    continue
                if h_text.lower() == title_norm and elem.name == "h1":
                    continue
                if try_parse_meta(h_text):
                    continue
                current_section = get_or_create_section(h_text)

            elif elem.name in ("ul", "ol"):
                items = []
                for li in elem.find_all("li", recursive=False):
                    li_text = re.sub(r"\s+", " ", li.get_text(" ", strip=True))
                    if li_text and li_text.lower() not in seen_texts:
                        seen_texts.add(li_text.lower())
                        if not try_parse_meta(li_text):
                            items.append(li_text)
                if items:
                    sec = current_section or get_or_create_section("Details")
                    current_section = sec
                    sec["bullets"].extend(items)

            elif elem.name == "dl":
                dts = elem.find_all("dt")
                dds = elem.find_all("dd")
                for dt, dd in zip(dts, dds):
                    k = re.sub(r"\s+", " ", dt.get_text(" ", strip=True)).rstrip(":")
                    v = re.sub(r"\s+", " ", dd.get_text(" ", strip=True))
                    if k and v:
                        try_parse_meta(f"{k}: {v}")

            elif elem.name == "p":
                # Check if <p> has multiple lines separated by <br>
                raw_lines = [
                    re.sub(r"\s+", " ", ln).strip()
                    for ln in elem.get_text(separator="\n").splitlines()
                    if ln.strip()
                ]
                for line in raw_lines:
                    if not line or line.lower() in seen_texts:
                        continue
                    if line.lower() == title_norm:
                        continue
                    seen_texts.add(line.lower())
                    if try_parse_meta(line):
                        continue
                    # Detect inline bullet lines
                    if re.match(r"^(?:[•▪◦‣–—*-]|\d+[.)])\s+", line):
                        cleaned_bullet = re.sub(r"^(?:[•▪◦‣–—*-]|\d+[.)])\s+", "", line).strip()
                        if cleaned_bullet:
                            sec = current_section or get_or_create_section("Details")
                            current_section = sec
                            sec["bullets"].append(cleaned_bullet)
                    else:
                        # Check if a short bold-only paragraph acts as a section heading
                        strong = elem.find(["strong", "b"])
                        if (
                            len(raw_lines) == 1
                            and strong
                            and len(line) <= 70
                            and re.sub(r"\s+", " ", strong.get_text(" ", strip=True)) == line
                            and not line.endswith(".")
                        ):
                            current_section = get_or_create_section(line.rstrip(":"))
                        else:
                            sec = current_section or get_or_create_section("Overview")
                            current_section = sec
                            sec["paragraphs"].append(line)

        # Drop empty sections
        sections = [s for s in sections if s["paragraphs"] or s["bullets"]]

        # Fallback: if DOM had no structured headings/paragraphs (e.g. plain divs), parse lines cleanly
        readable_text = cls._clean_readable_text(root.get_text(separator="\n"))
        if not sections and readable_text:
            known_headings = (
                "about the company",
                "about us",
                "about the role",
                "job description",
                "role overview",
                "overview",
                "key responsibilities",
                "responsibilities",
                "what you'll do",
                "what you will do",
                "eligibility criteria",
                "eligibility",
                "requirements",
                "qualifications",
                "skills required",
                "required skills",
                "preferred qualifications",
                "perks",
                "benefits",
                "perks & benefits",
                "how to apply",
            )
            cur = {"heading": "Job Details", "paragraphs": [], "bullets": []}
            for line in readable_text.splitlines():
                if line.lower() == title_norm:
                    continue
                if try_parse_meta(line):
                    continue
                stripped_heading = re.sub(r"^[^\w]+", "", line).strip().rstrip(":").lower()
                if stripped_heading in known_headings and len(line) <= 80:
                    if cur["paragraphs"] or cur["bullets"]:
                        sections.append(cur)
                    cur = {"heading": line.rstrip(":"), "paragraphs": [], "bullets": []}
                elif re.match(r"^(?:[•▪◦‣–—*-]|\d+[.)])\s+", line):
                    cur["bullets"].append(re.sub(r"^(?:[•▪◦‣–—*-]|\d+[.)])\s+", "", line).strip())
                else:
                    cur["paragraphs"].append(line)
            if cur["paragraphs"] or cur["bullets"]:
                sections.append(cur)

        # Also scan full readable_text for any metadata labels missed inside divs/spans
        for line in readable_text.splitlines():
            if len(line) <= 140:
                try_parse_meta(line)

        return meta, sections, readable_text

    @staticmethod
    def _extract_job_jsonld(soup: BeautifulSoup) -> dict:
        info: dict = {}
        for script in soup.find_all("script", attrs={"type": "application/ld+json"}):
            raw = script.string or script.get_text()
            if not raw:
                continue
            try:
                data = json.loads(raw)
            except Exception:
                continue

            candidates = []
            if isinstance(data, list):
                candidates.extend(data)
            elif isinstance(data, dict):
                if "@graph" in data and isinstance(data["@graph"], list):
                    candidates.extend(data["@graph"])
                candidates.append(data)

            for item in candidates:
                if not isinstance(item, dict):
                    continue
                item_type = item.get("@type", "")
                if isinstance(item_type, list):
                    is_job = any("JobPosting" in str(t) for t in item_type)
                else:
                    is_job = "JobPosting" in str(item_type)
                if not is_job:
                    continue

                if item.get("title"):
                    info["title"] = str(item["title"]).strip()
                if item.get("description"):
                    info["description"] = str(item["description"])
                org = item.get("hiringOrganization")
                if isinstance(org, dict) and org.get("name"):
                    info["company"] = str(org["name"]).strip()
                elif isinstance(org, str):
                    info["company"] = org.strip()

                emp = item.get("employmentType")
                if isinstance(emp, list):
                    info["employment_type"] = ", ".join(str(x) for x in emp if x)
                elif emp:
                    info["employment_type"] = str(emp).strip()

                loc = item.get("jobLocation")
                if isinstance(loc, list) and loc:
                    loc = loc[0]
                if isinstance(loc, dict):
                    addr = loc.get("address")
                    if isinstance(addr, dict):
                        parts = [
                            addr.get("addressLocality"),
                            addr.get("addressRegion"),
                            addr.get("addressCountry"),
                        ]
                        loc_str = ", ".join(str(p) for p in parts if p)
                        if loc_str:
                            info["location"] = loc_str
                    elif isinstance(addr, str):
                        info["location"] = addr.strip()
                elif item.get("jobLocationType"):
                    info["location"] = str(item["jobLocationType"]).strip()

                salary = item.get("baseSalary")
                if isinstance(salary, dict):
                    val = salary.get("value")
                    curr = salary.get("currency", "")
                    if isinstance(val, dict):
                        min_v = val.get("minValue")
                        max_v = val.get("maxValue")
                        single_v = val.get("value")
                        unit = val.get("unitText", "")
                        if min_v and max_v:
                            info["salary"] = f"{curr} {min_v} - {max_v} {unit}".strip()
                        elif single_v:
                            info["salary"] = f"{curr} {single_v} {unit}".strip()
                    elif val:
                        info["salary"] = f"{curr} {val}".strip()
                return info
        return info


NON_JOB_DOMAINS = {
    "youtube.com",
    "youtu.be",
    "instagram.com",
    "facebook.com",
    "fb.com",
    "twitter.com",
    "x.com",
    "tiktok.com",
    "netflix.com",
    "spotify.com",
    "wikipedia.org",
    "reddit.com",
    "pinterest.com",
    "twitch.tv",
    "whatsapp.com",
    "telegram.org",
    "web.whatsapp.com",
    "bing.com",
    "yahoo.com",
    "flipkart.com",
    "myntra.com",
    "zomato.com",
    "swiggy.com",
    "hotstar.com",
    "primevideo.com",
}

CONDITIONAL_NON_JOB_DOMAINS = {
    "google.com",
    "amazon.com",
    "amazon.in",
    "github.com",
    "medium.com",
}

JOB_BOARD_HINTS = (
    "linkedin.com/jobs",
    "indeed.",
    "internshala.",
    "naukri.",
    "glassdoor.",
    "wellfound.",
    "angel.co",
    "greenhouse.io",
    "lever.co",
    "myworkdayjobs.com",
    "ashbyhq.com",
    "smartrecruiters.com",
    "workable.com",
    "bamboohr.com",
    "icims.com",
    "unstop.com",
    "foundit.in",
    "instahyre.com",
    "amazon.jobs",
    "careers.",
    "jobs.",
)

JOB_CONTENT_KEYWORDS = (
    "responsibilities",
    "qualifications",
    "requirements",
    "job description",
    "apply now",
    "apply for this",
    "internship",
    "full-time",
    "part-time",
    "stipend",
    "salary",
    "compensation",
    "hiring",
    "vacancy",
    "openings",
    "role overview",
    "skills required",
    "preferred qualifications",
    "experience required",
    "employment type",
    "eligibility",
    "ctc",
    "recruiter",
    "about the role",
    "who can apply",
)


def _strip_www(host: str) -> str:
    host = (host or "").lower().split(":")[0]
    for prefix in ("www.", "m.", "mobile."):
        if host.startswith(prefix):
            host = host[len(prefix):]
    return host


def _classify_job_relevance(url: str, text: str, extracted_data: dict | None) -> tuple[bool, str]:
    parsed = urlparse(url)
    host = _strip_www(parsed.netloc)
    path_lower = (parsed.path or "").lower()
    full_lower = url.lower()

    # 1. Explicit non-job entertainment/social/shopping domains
    for blocked in NON_JOB_DOMAINS:
        if host == blocked or host.endswith("." + blocked):
            return False, f"'{host}' is not a job portal or career page."

    # 2. General sites unless explicitly on a /careers or /jobs path
    for cond in CONDITIONAL_NON_JOB_DOMAINS:
        if (host == cond or host.endswith("." + cond)) and not any(
            seg in path_lower for seg in ("/career", "/job", "/hiring", "/opening", "/intern")
        ):
            return False, f"'{host}' URL does not point to a careers or job posting page."

    # 3. Known job board / ATS domains
    if any(hint in full_lower for hint in JOB_BOARD_HINTS):
        return True, "Recognized job portal or careers page."

    # 4. Structured metadata or strong job-content signals in extracted page text
    if extracted_data:
        meta_hits = sum(
            1
            for k in ("company", "salary", "employment_type", "experience", "duration")
            if extracted_data.get(k)
        )
        if meta_hits >= 2:
            return True, "Structured job metadata detected."

    lower_text = (text or "").lower()
    keyword_hits = sum(1 for kw in JOB_CONTENT_KEYWORDS if kw in lower_text)
    if keyword_hits >= 2:
        return True, f"Detected {keyword_hits} job-posting signals."

    if any(seg in path_lower for seg in ("/career", "/job", "/hiring", "/vacancy", "/internship", "/apply")):
        if keyword_hits >= 1 or not lower_text:
            return True, "Career/job URL path detected."

    return False, "Page content does not appear to be a job or internship posting."


class JobGuardDecisionEngine:
    def __init__(self, url_model, job_model, tfidf_vectorizer, fetcher: SecureURLFetcher | None = None):
        self.url_model = url_model
        self.job_model = job_model
        self.tfidf = tfidf_vectorizer
        self.fetcher = fetcher or SecureURLFetcher()

    def analyze_url(self, url: str) -> dict:
        parsed_host = _strip_www(urlparse(url).netloc)

        # Fast-reject known non-job domains (e.g., YouTube, Instagram, Wikipedia) before fetching
        for blocked in NON_JOB_DOMAINS:
            if parsed_host == blocked or parsed_host.endswith("." + blocked):
                return {
                    "url": url,
                    "domain": urlparse(url).netloc,
                    "is_job_posting": False,
                    "website_reachable": True,
                    "job_extraction_status": "Not a Job Posting",
                    "evidence_confidence": "N/A",
                    "estimated_risk_percentage": None,
                    "classification": "NOT A JOB POSTING",
                    "detected_warnings": [
                        f"'{parsed_host}' is a non-job website (social media, video, search, or shopping)."
                    ],
                    "explanation": (
                        "JobGuard AI only analyzes job and internship links. "
                        "Please paste a valid career portal or job posting URL."
                    ),
                    "url_risk_prob": None,
                    "job_risk_prob": None,
                    "extracted_data": None,
                }

        fetch_result = self.fetcher.fetch_text(url)

        report = {
            "url": url,
            "domain": fetch_result.get("domain", urlparse(url).netloc),
            "is_job_posting": True,
            "website_reachable": fetch_result["status"] == "success",
            "job_extraction_status": "Success" if fetch_result["text"] else "Failed/No Text",
            "evidence_confidence": "LOW",
            "estimated_risk_percentage": 0.0,
            "classification": "GREY (UNREACHABLE)",
            "detected_warnings": [],
            "explanation": "",
            "url_risk_prob": None,
            "job_risk_prob": None,
            "extracted_data": fetch_result.get("extracted_data"),
        }

        # Check job relevance after fetching content
        is_job, relevance_reason = _classify_job_relevance(
            url, fetch_result.get("text", ""), fetch_result.get("extracted_data")
        )
        if not is_job:
            report["is_job_posting"] = False
            report["job_extraction_status"] = "Not a Job Posting"
            report["evidence_confidence"] = "N/A"
            report["estimated_risk_percentage"] = None
            report["classification"] = "NOT A JOB POSTING"
            report["detected_warnings"] = [relevance_reason]
            report["explanation"] = (
                "This link does not appear to be a job or internship posting. "
                "JobGuard AI only calculates risk scores for job application links."
            )
            report["extracted_data"] = None
            return report

        # Always compute URL structural risk for valid job links
        url_features = extract_url_features(url)
        url_df = pd.DataFrame([url_features])[FEATURE_COLS]
        url_risk_prob = float(self.url_model.predict_proba(url_df)[0, 1])
        report["url_risk_prob"] = round(url_risk_prob, 4)

        if url_risk_prob > 0.6:
            report["detected_warnings"].append("Suspicious URL structure detected.")

        if fetch_result["status"] == "error":
            report["detected_warnings"].append(fetch_result["message"])
            report["estimated_risk_percentage"] = round(url_risk_prob * 100, 1)
            report["explanation"] = (
                "Unable to reach or securely parse the website. Risk estimate is based on URL structure only."
            )
            return report

        text = fetch_result["text"]
        job_risk_prob = 0.0

        if len(text) > 100:
            clean_text = re.sub(r"\s+", " ", text).strip().lower()
            vec_text = self.tfidf.transform([clean_text])
            job_risk_prob = float(self.job_model.predict_proba(vec_text)[0, 1])
            report["job_risk_prob"] = round(job_risk_prob, 4)
            if job_risk_prob > 0.7:
                report["detected_warnings"].append("Job posting language resembles known fraudulent patterns.")
            combined_risk = (url_risk_prob * 0.3) + (job_risk_prob * 0.7)
            report["evidence_confidence"] = "HIGH"
        else:
            report["detected_warnings"].append("Insufficient text found on page to analyze job description.")
            combined_risk = url_risk_prob
            report["evidence_confidence"] = "MEDIUM"

        report["estimated_risk_percentage"] = round(combined_risk * 100, 1)

        if combined_risk >= 0.7:
            report["classification"] = "RED (HIGH RISK)"
            report["explanation"] = "Strong indicators of fraud detected. Do not submit sensitive information."
        elif combined_risk >= 0.4:
            report["classification"] = "YELLOW (SUSPICIOUS)"
            report["explanation"] = "Some suspicious elements detected. Proceed with caution and verify the employer."
        else:
            report["classification"] = "GREEN (LOW RISK)"
            report["explanation"] = "No significant fraudulent indicators detected based on available evidence."

        return report
