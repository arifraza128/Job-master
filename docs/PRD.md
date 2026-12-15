# Product Requirements Document (PRD) — AI Resume ATS Analyzer & Optimizer

## 1. Product Definition
The **AI Resume ATS Analyzer & Optimizer** helps job seekers answer three questions:
1. Does my resume appear relevant to this specific job?
2. What is preventing a stronger match?
3. How can I improve the document without inventing experience or skills?

### Core Principle
Always display **two separate results**:
1. **Job Match Estimate (0–100)**: Transparent, weighted comparison between the resume and the supplied job description.
2. **Resume Parseability / ATS Readability**: Independent diagnostic of text extraction, reading order, contact/section/date recognition, and layout risks.

## 2. Non-Negotiable Principles
- Never fabricate skills, certifications, job titles, employers, dates, degrees, metrics, or project outcomes.
- Label absent skills as **"not evidenced in this resume"** — never claim the candidate lacks the skill.
- Never market the output as an official employer ATS score or guarantee of an interview.
- Keep uploaded resumes private, default to transient processing, never log raw text/PII, and provide verified deletion.

## 3. Functional Requirements
- **FR-01 Resume Upload**: Accept PDF, DOCX, TXT with MIME/signature/size/page validation and actionable errors.
- **FR-02 JD Input**: Accept pasted text or uploaded JD; extract title, required/preferred skills, responsibilities, seniority, and education.
- **FR-03 Resume Parser**: Extract contact, summary, education, experience, projects, skills, certifications, and dates with source character spans.
- **FR-04 Match Analysis**: Return Job Match Estimate (0–100), 7-component breakdown with proportional weight redistribution, matched evidence, not-evidenced list, confidence, and limitations.
- **FR-05 Parseability**: Report extraction/reading-order/section/date/layout risks separately.
- **FR-06 Suggestions**: Rank truthful edits by impact, link to evidence, and separate unsupported JD skills into a "Skills to Develop / Confirm" panel.
- **FR-07 Regeneration**: Generate LaTeX, DOCX, and PDF using only verified facts and user-confirmed edits; show before/after diff and re-parse exported files.
- **FR-08 Privacy**: Default transient processing, no raw text logs, and verified deletion endpoint (`DELETE /api/v1/resumes/{resume_id}`).
- **FR-09 Model Traceability**: Expose `model_version`, `taxonomy_version`, scoring weights, and evaluation metadata in `/api/v1/model-info` and every analysis response.
