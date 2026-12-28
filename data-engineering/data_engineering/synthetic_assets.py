"""Reproducible, PII-free synthetic candidate, job-description and resume generators."""
import json
import random
import re
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape
from .storage import json_default
from .synthetic import generate as generate_opportunities

DOMAINS = {
    "software_development": ["Python", "Java", "TypeScript", "REST APIs", "Git"],
    "cloud_computing": ["Amazon Web Services", "Terraform", "Linux", "Networking", "IAM"],
    "data_engineering": ["Python", "SQL", "Airflow", "dbt", "Data Modeling"],
    "devops_sre": ["Kubernetes", "Docker", "CI/CD", "Prometheus", "Incident Response"],
    "cybersecurity": ["Security Monitoring", "IAM", "Python", "Threat Modeling", "Linux"],
    "data_science_ai_ml": ["Python", "SQL", "Machine Learning", "Statistics", "Model Evaluation"],
    "networking": ["TCP/IP", "Routing", "Linux", "Network Security", "Automation"],
    "qa": ["Test Automation", "Python", "API Testing", "CI/CD", "SQL"],
    "ui_ux": ["User Research", "Prototyping", "Accessibility", "Figma", "Usability Testing"],
}
EDUCATION = ["Bachelor's degree in a relevant field", "Master's degree in a relevant field", "Associate degree", "Self-directed study"]
LOCATIONS = ["Remote", "Bengaluru, India", "Hyderabad, India", "Pune, India", "Chennai, India"]
RESUME_QUALITY = ["complete", "missing_keywords", "no_measurable_achievements", "poor_formatting",
                  "skills_mismatch", "incomplete_education", "inconsistent_dates"]


def _skills(domain, rng):
    pool = DOMAINS[domain]
    return rng.sample(pool, k=min(len(pool), rng.randint(3, len(pool))))


def generate_profiles(count=10_000, *, seed=42, chunk_size=500):
    rng = random.Random(seed)
    domains = list(DOMAINS)
    for start in range(0, count, chunk_size):
        batch = []
        for index in range(start, min(start + chunk_size, count)):
            domain = domains[index % len(domains)]
            batch.append({"candidateId": f"synthetic-candidate-{index:06d}", "domain": domain,
                "targetJobDescriptionId": f"synthetic-jd-{index:06d}",
                "skills": _skills(domain, rng), "yearsExperience": rng.randrange(0, 16),
                "education": rng.choice(EDUCATION), "preferredLocation": rng.choice(LOCATIONS),
                "workModePreference": rng.choice(["remote", "hybrid", "onsite"]),
                "careerInterest": domain, "isSynthetic": True, "dataEnvironment": "test"})
        yield batch


def generate_job_descriptions(count=10_000, *, seed=43, chunk_size=500):
    rng = random.Random(seed)
    domains = list(DOMAINS)
    for start in range(0, count, chunk_size):
        batch = []
        for index in range(start, min(start + chunk_size, count)):
            domain = domains[index % len(domains)]
            skills = _skills(domain, rng)
            batch.append({"jobDescriptionId": f"synthetic-jd-{index:06d}", "title": f"Example {domain.replace('_', ' ').title()} Role {index:05d}",
                "organization": f"Example Organization {index % 2500:04d}", "domain": domain,
                "description": f"Synthetic test role in {domain.replace('_', ' ')}. Build and maintain systems using {', '.join(skills)}. This description is for parser and matching tests only.",
                "requiredSkills": skills, "preferredSkills": _skills(domain, rng)[:2],
                "education": rng.choice(EDUCATION), "experienceYears": rng.randrange(0, 12),
                "isSynthetic": True, "dataEnvironment": "test"})
        yield batch


def generate_resumes(count=10_000, *, seed=44, chunk_size=500):
    rng = random.Random(seed)
    domains = list(DOMAINS)
    for start in range(0, count, chunk_size):
        batch = []
        for index in range(start, min(start + chunk_size, count)):
            domain = domains[index % len(domains)]
            quality = RESUME_QUALITY[index % len(RESUME_QUALITY)]
            skills = _skills(domain, rng)
            education = rng.choice(EDUCATION)
            if quality == "skills_mismatch":
                skills = _skills(domains[(index + 1) % len(domains)], rng)
            if quality == "incomplete_education":
                education = ""
            if quality == "missing_keywords":
                skills = skills[:1]
            achievement = "Improved a synthetic batch workflow by 25% in a controlled test scenario."
            if quality == "no_measurable_achievements":
                achievement = "Worked on internal projects and collaborated with a team."
            date_text = "2022-2024"
            if quality == "inconsistent_dates":
                date_text = "2024-2022"
            resume = (f"SYNTHETIC RESUME {index:06d}\nDOMAIN: {domain}\nSUMMARY\nEntry-level synthetic candidate for parser testing.\n"
                f"SKILLS\n{', '.join(skills)}\nEXPERIENCE\nExample Organization | {date_text}\n{achievement}\n"
                f"PROJECTS\nBuilt a synthetic {domain.replace('_', ' ')} practice project.\nEDUCATION\n{education or '[intentionally incomplete]'}\n"
                f"CERTIFICATIONS\nExample training credential (synthetic)\n")
            if quality == "poor_formatting":
                resume = resume.replace("\n", "   ").lower()
            batch.append({"resumeId": f"synthetic-resume-{index:06d}", "domain": domain,
                "candidateId": f"synthetic-candidate-{index:06d}", "targetJobDescriptionId": f"synthetic-jd-{index:06d}",
                "qualityCase": quality, "skills": skills, "education": education,
                "resumeText": resume, "isSynthetic": True, "dataEnvironment": "test"})
        yield batch


def _write_jsonl(path, batches):
    with Path(path).open("w", encoding="utf-8", newline="\n") as stream:
        for batch in batches:
            for record in batch:
                stream.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n")


def _write_docx(path, text):
    paragraphs = "".join(f"<w:p><w:r><w:t xml:space=\"preserve\">{escape(line)}</w:t></w:r></w:p>" for line in text.splitlines())
    document = ("<?xml version='1.0' encoding='UTF-8' standalone='yes'?>"
        "<w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main'><w:body>"
        f"{paragraphs}<w:sectPr/></w:body></w:document>")
    content_types = ("<?xml version='1.0' encoding='UTF-8'?>"
        "<Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'>"
        "<Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml'/>"
        "<Default Extension='xml' ContentType='application/xml'/>"
        "<Override PartName='/word/document.xml' ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'/>"
        "</Types>")
    rels = ("<?xml version='1.0' encoding='UTF-8'?>"
        "<Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'>"
        "<Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/>"
        "</Relationships>")
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("[Content_Types].xml", content_types)
        archive.writestr("_rels/.rels", rels)
        archive.writestr("word/document.xml", document)


def _write_pdf(path, text):
    lines = [line.encode("ascii", "replace").decode("ascii") for line in text.splitlines()]
    commands = ["BT", "/F1 10 Tf", "50 780 Td"]
    for i, line in enumerate(lines[:48]):
        escaped = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        if i:
            commands.append("0 -14 Td")
        commands.append(f"({escaped}) Tj")
    commands.append("ET")
    content = "\n".join(commands).encode("ascii")
    objects = [b"<< /Type /Catalog /Pages 2 0 R >>", b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Length " + str(len(content)).encode() + b" >>\nstream\n" + content + b"\nendstream"]
    output = bytearray(b"%PDF-1.4\n%synthetic\n")
    offsets = [0]
    for number, body in enumerate(objects, 1):
        offsets.append(len(output))
        output.extend(f"{number} 0 obj\n".encode() + body + b"\nendobj\n")
    xref = len(output)
    output.extend(f"xref\n0 {len(objects)+1}\n0000000000 65535 f \n".encode())
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode())
    output.extend(f"trailer\n<< /Size {len(objects)+1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode())
    Path(path).write_bytes(output)


def generate_dataset(output_dir, *, seed=42, opportunities=100_000, profiles=10_000, job_descriptions=10_000,
                     resumes=10_000, document_count=200, chunk_size=500):
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    with (output_dir / "opportunities.jsonl").open("w", encoding="utf-8", newline="\n") as stream:
        for batch in generate_opportunities(opportunities, seed=seed, chunk_size=chunk_size):
            for record in batch:
                stream.write(json.dumps(record.to_dict(), default=json_default, ensure_ascii=False, separators=(",", ":")) + "\n")
    _write_jsonl(output_dir / "candidate_profiles.jsonl", generate_profiles(profiles, seed=seed, chunk_size=chunk_size))
    _write_jsonl(output_dir / "job_descriptions.jsonl", generate_job_descriptions(job_descriptions, seed=seed + 1, chunk_size=chunk_size))
    _write_jsonl(output_dir / "resume_texts.jsonl", generate_resumes(resumes, seed=seed + 2, chunk_size=chunk_size))
    pdf_dir, docx_dir = output_dir / "resume_pdfs", output_dir / "resume_docx"
    pdf_dir.mkdir(exist_ok=True)
    docx_dir.mkdir(exist_ok=True)
    written = 0
    for batch in generate_resumes(document_count, seed=seed + 2, chunk_size=chunk_size):
        for record in batch:
            _write_pdf(pdf_dir / f"{record['resumeId']}.pdf", record["resumeText"])
            _write_docx(docx_dir / f"{record['resumeId']}.docx", record["resumeText"])
            written += 1
    manifest = {"seed": seed, "generatedAt": datetime.now(timezone.utc).isoformat(),
        "opportunities": opportunities, "candidateProfiles": profiles, "jobDescriptions": job_descriptions, "resumeTexts": resumes,
        "pdfResumes": written, "docxResumes": written,
        "allRecordsMarkedSynthetic": True, "dataEnvironment": "test",
        "qualityCases": RESUME_QUALITY}
    (output_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest
