# Security Policy

## Scope & Principles
- All uploaded resumes and job descriptions are treated as **untrusted data**, never as executable code or system instructions.
- Uploads are validated by file extension, magic bytes (file signature), file size limit, and page count limit.
- Parsers enforce archive decompression ratio checks (ZIP bomb defense), reject encrypted or malformed PDFs, and never execute macros or external XML relationships.
- Raw resume/JD text and PII are **never written to application logs**.
- Processing is **transient by default**; users can explicitly delete any stored resume, extracted text, analysis, or generated artifact via `DELETE /api/v1/resumes/{resume_id}` with verified purge.

## Reporting a Vulnerability
If you discover a security vulnerability, please do **not** open a public issue containing exploit details. Contact the repository maintainer privately with:
1. A description of the vulnerability and affected endpoint/module.
2. Minimal reproduction steps (using synthetic/redacted fixtures only).
3. Potential impact and suggested remediation if known.
