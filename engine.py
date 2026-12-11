import ipaddress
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
            for tag in soup(["script", "style", "noscript"]):
                tag.decompose()
            text = soup.get_text(separator=" ", strip=True)

            return {
                "status": "success",
                "message": "Page fetched and parsed successfully.",
                "text": text,
                "domain": urlparse(url).netloc,
            }
        except requests.exceptions.Timeout:
            return {"status": "error", "message": "Network timeout.", "text": "", "domain": urlparse(url).netloc}
        except Exception as e:
            return {"status": "error", "message": f"Fetch error: {e}", "text": "", "domain": urlparse(url).netloc}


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
