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
                or (og_title.get("content").strip() if og_title and og_title.get("content") else "")
                or (h1_tag.get_text(" ", strip=True) if h1_tag else "")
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

            # Flat text for ML model
            text = soup.get_text(separator=" ", strip=True)

            # Extract readable headings
            headings = []
            for h in soup.find_all(["h1", "h2", "h3"]):
                h_text = re.sub(r"\s+", " ", h.get_text(" ", strip=True))
                if h_text and len(h_text) > 2 and h_text not in headings:
                    headings.append(h_text[:160])
                if len(headings) >= 8:
                    break

            # Extract readable job description / main content
            if structured.get("description"):
                desc_soup = BeautifulSoup(structured["description"], "html.parser")
                readable_text = self._clean_readable_text(desc_soup.get_text(separator="\n"))
            else:
                main_container = soup.find("main") or soup.find("article") or soup.body or soup
                readable_text = self._clean_readable_text(main_container.get_text(separator="\n"))

            extracted_data = {
                "title": page_title or None,
                "company": structured.get("company") or None,
                "location": structured.get("location") or None,
                "employment_type": structured.get("employment_type") or None,
                "salary": structured.get("salary") or None,
                "meta_description": meta_description or None,
                "headings": headings,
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


class JobGuardDecisionEngine:
    def __init__(self, url_model, job_model, tfidf_vectorizer, fetcher: SecureURLFetcher | None = None):
        self.url_model = url_model
        self.job_model = job_model
        self.tfidf = tfidf_vectorizer
        self.fetcher = fetcher or SecureURLFetcher()

    def analyze_url(self, url: str) -> dict:
        fetch_result = self.fetcher.fetch_text(url)

        report = {
            "url": url,
            "domain": fetch_result.get("domain", urlparse(url).netloc),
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

        # Always compute URL structural risk even if fetch fails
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
