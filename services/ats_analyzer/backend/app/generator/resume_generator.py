from __future__ import annotations

import base64
import difflib
import io
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import docx
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from backend.app.parser.document_parser import ParsedResume, parse_resume_bytes

UNICODE_REPLACEMENTS = {
    "\u2013": "--",      # en-dash
    "\u2014": "---",     # em-dash
    "\u2018": "'",       # left single quote
    "\u2019": "'",       # right single quote
    "\u201c": "``",      # left double quote
    "\u201d": "''",      # right double quote
    "\u2022": "-",       # bullet
    "\u25cf": "-",       # black circle
    "\u25aa": "-",       # small square
    "\u2714": "*",       # heavy check
    "\u2713": "*",       # check mark
    "\u2192": "->",      # right arrow
    "\u20b9": "INR ",    # rupee symbol
    "\u00a0": " ",       # nbsp
    "\u200b": "",        # zero-width space
}

LATEX_SPECIAL_CHARS = {
    "\\": r"\textbackslash{}",
    "&": r"\&",
    "%": r"\%",
    "$": r"\$",
    "#": r"\#",
    "_": r"\_",
    "{": r"\{",
    "}": r"\}",
    "~": r"\textasciitilde{}",
    "^": r"\textasciicircum{}",
    "|": r"\textbar{}",
}


def escape_latex(text: str) -> str:
    normalized = text
    for src, dst in UNICODE_REPLACEMENTS.items():
        normalized = normalized.replace(src, dst)
    # Strip any remaining non-ASCII characters that can break pdflatex
    normalized = normalized.encode("ascii", "ignore").decode("ascii")
    return "".join(LATEX_SPECIAL_CHARS.get(ch, ch) for ch in normalized)


@dataclass
class GeneratedResumeResult:
    output_format: str  # "latex" | "docx" | "pdf"
    revised_plain_text: str
    diff_unified: str
    change_log: list[dict[str, str]]
    latex_source: str | None
    file_base64: str
    filename: str
    validation: dict[str, Any]


def build_truthful_revised_text(
    resume: ParsedResume,
    user_confirmed_skills: list[str] | None = None,
    approved_summary_override: str | None = None,
    approved_bullet_edits: dict[str, str] | None = None,
) -> tuple[str, list[dict[str, str]]]:
    """
    Reconstruct a clean single-column ATS-readable resume strictly from:
    1) Verified parsed sections of the original resume
    2) Explicitly user-confirmed skills / edits
    Never injects unconfirmed JD skills or invented metrics.
    """
    confirmed_skills = [s.strip() for s in (user_confirmed_skills or []) if s.strip()]
    bullet_edits = approved_bullet_edits or {}
    change_log: list[dict[str, str]] = []

    name = resume.contact.get("name") or "Candidate Name"
    contact_parts = [
        p
        for p in (
            resume.contact.get("email"),
            resume.contact.get("phone"),
            resume.contact.get("profile_url"),
        )
        if p
    ]

    lines: list[str] = [name]
    if contact_parts:
        lines.append(" | ".join(contact_parts))
    lines.append("")

    # Summary
    orig_summary = resume.sections.get("summary", "").strip()
    if approved_summary_override and approved_summary_override.strip():
        lines.extend(["SUMMARY", approved_summary_override.strip(), ""])
        change_log.append(
            {
                "section": "summary",
                "change": "Updated summary with user-approved text",
                "evidence_source": "Explicit user confirmation",
            }
        )
    elif orig_summary:
        lines.extend(["SUMMARY", orig_summary, ""])

    # Experience
    if "experience" in resume.sections:
        exp_text = resume.sections["experience"]
        for old_b, new_b in bullet_edits.items():
            if old_b in exp_text and new_b.strip():
                exp_text = exp_text.replace(old_b, new_b.strip(), 1)
                change_log.append(
                    {
                        "section": "experience",
                        "change": f"Edited bullet -> '{new_b.strip()[:100]}'",
                        "evidence_source": "Original experience bullet + user approval",
                    }
                )
        lines.extend(["EXPERIENCE", exp_text, ""])

    # Projects
    if "projects" in resume.sections:
        lines.extend(["PROJECTS", resume.sections["projects"], ""])

    # Education
    if "education" in resume.sections:
        lines.extend(["EDUCATION", resume.sections["education"], ""])

    # Skills (original verified + explicitly user-confirmed only)
    orig_skills_text = resume.sections.get("skills", "").strip()
    existing_lower = orig_skills_text.lower()
    newly_added = [sk for sk in confirmed_skills if sk.lower() not in existing_lower]

    if orig_skills_text or newly_added:
        combined_skills = orig_skills_text
        if newly_added:
            sep = ", " if combined_skills else ""
            combined_skills = f"{combined_skills}{sep}{', '.join(newly_added)}"
            change_log.append(
                {
                    "section": "skills",
                    "change": f"Added user-confirmed skill(s): {', '.join(newly_added)}",
                    "evidence_source": "Explicit user confirmation in Skills to Confirm panel",
                }
            )
        lines.extend(["SKILLS", combined_skills, ""])

    # Certifications
    if "certifications" in resume.sections:
        lines.extend(["CERTIFICATIONS", resume.sections["certifications"], ""])

    if not change_log:
        change_log.append(
            {
                "section": "layout",
                "change": "Reformatted verified resume facts into clean single-column ATS-readable layout",
                "evidence_source": "Original uploaded resume",
            }
        )

    revised = "\n".join(lines).strip() + "\n"
    return revised, change_log


def render_latex(revised_text: str) -> tuple[str, dict[str, Any]]:
    """Generate a clean, Overleaf/pdflatex-ready single-column ATS LaTeX resume."""
    lines = revised_text.splitlines()
    title = escape_latex(lines[0].strip()) if lines and lines[0].strip() else "Resume"

    contact = ""
    body_start = 1
    if len(lines) > 1 and ("|" in lines[1] or "@" in lines[1]):
        contact_parts = [escape_latex(p.strip()) for p in lines[1].split("|") if p.strip()]
        contact = r" \enspace\textbar\enspace ".join(contact_parts)
        body_start = 2

    body_blocks: list[str] = []
    known_headers = {"SUMMARY", "EXPERIENCE", "PROJECTS", "EDUCATION", "SKILLS", "CERTIFICATIONS"}
    in_list = False

    for raw in lines[body_start:]:
        s = raw.strip()
        if not s:
            if in_list:
                body_blocks.append(r"\end{itemize}")
                in_list = False
            continue
        if s.upper() in known_headers:
            if in_list:
                body_blocks.append(r"\end{itemize}")
                in_list = False
            body_blocks.append("")
            body_blocks.append(rf"\section*{{{escape_latex(s.title())}}}")
        elif s.startswith(("-", "*", "•", "●", "▪")):
            item_text = s.lstrip("-*•●▪ ").strip()
            if not item_text:
                continue
            if not in_list:
                body_blocks.append(r"\begin{itemize}")
                in_list = True
            body_blocks.append(rf"  \item {escape_latex(item_text)}")
        else:
            if in_list:
                body_blocks.append(r"\end{itemize}")
                in_list = False
            body_blocks.append(escape_latex(s))
            body_blocks.append("")

    if in_list:
        body_blocks.append(r"\end{itemize}")

    # Collapse consecutive blank lines for clean formatting
    cleaned_body: list[str] = []
    for line in body_blocks:
        if line == "" and (not cleaned_body or cleaned_body[-1] == ""):
            continue
        cleaned_body.append(line)

    header_block = f"\\begin{{center}}\n  {{\\LARGE\\bfseries {title}}}"
    if contact:
        header_block += f"\\\\[4pt]\n  {{\\small {contact}}}\n"
    else:
        header_block += "\n"
    header_block += "\\end{center}\n"

    latex_src = (
        "\\documentclass[11pt,letterpaper]{article}\n"
        "\\usepackage[utf8]{inputenc}\n"
        "\\usepackage[T1]{fontenc}\n"
        "\\usepackage{lmodern}\n"
        "\\usepackage[margin=0.7in]{geometry}\n"
        "\\usepackage{enumitem}\n"
        "\\usepackage{titlesec}\n"
        "\\usepackage{parskip}\n"
        "\\usepackage[hidelinks]{hyperref}\n\n"
        "\\pagestyle{empty}\n"
        "\\setlength{\\parindent}{0pt}\n"
        "\\setlength{\\parskip}{4pt}\n"
        "\\setlist[itemize]{leftmargin=1.5em, noitemsep, topsep=2pt, partopsep=0pt}\n"
        "\\titleformat{\\section}{\\large\\bfseries\\uppercase}{}{0em}{}[\\titlerule]\n"
        "\\titlespacing*{\\section}{0pt}{10pt}{4pt}\n\n"
        "\\begin{document}\n\n"
        + header_block
        + "\n"
        + "\n".join(cleaned_body).strip()
        + "\n\n\\end{document}\n"
    )

    validation = validate_latex_source(latex_src)
    return latex_src, validation


def validate_latex_source(latex_src: str) -> dict[str, Any]:
    """Validate LaTeX structure, balanced braces/environments, and compile with pdflatex if installed."""
    errors: list[str] = []
    if r"\begin{document}" not in latex_src or r"\end{document}" not in latex_src:
        errors.append("Missing \\begin{document} or \\end{document}.")
    if latex_src.count(r"\begin{itemize}") != latex_src.count(r"\end{itemize}"):
        errors.append("Unbalanced itemize environments.")

    # Brace balance check ignoring escaped \{ and \}
    cleaned = latex_src.replace(r"\{", "").replace(r"\}", "")
    if cleaned.count("{") != cleaned.count("}"):
        errors.append("Unbalanced curly braces in generated LaTeX.")

    compiled = False
    compiler_used = None
    pdflatex_bin = shutil.which("pdflatex")
    if pdflatex_bin and not errors:
        compiler_used = "pdflatex"
        with tempfile.TemporaryDirectory() as tmpdir:
            tex_path = Path(tmpdir) / "resume.tex"
            tex_path.write_text(latex_src, encoding="utf-8")
            proc = subprocess.run(
                [pdflatex_bin, "-interaction=nonstopmode", "-halt-on-error", str(tex_path)],
                cwd=tmpdir,
                capture_output=True,
                text=True,
                timeout=20,
            )
            compiled = proc.returncode == 0
            if not compiled:
                errors.append("pdflatex compilation returned non-zero exit code.")

    return {
        "syntax_valid": len(errors) == 0,
        "compiler_available": pdflatex_bin is not None,
        "compiler_used": compiler_used,
        "compiled_pdf": compiled,
        "errors": errors,
    }


def render_docx_bytes(revised_text: str) -> bytes:
    document = docx.Document()
    known_headers = {"SUMMARY", "EXPERIENCE", "PROJECTS", "EDUCATION", "SKILLS", "CERTIFICATIONS"}
    for idx, raw in enumerate(revised_text.splitlines()):
        s = raw.strip()
        if not s:
            continue
        if idx == 0:
            document.add_heading(s, level=1)
        elif s.upper() in known_headers:
            document.add_heading(s, level=2)
        elif s.startswith(("-", "*", "•")):
            document.add_paragraph(s.lstrip("-*• ").strip(), style="List Bullet")
        else:
            document.add_paragraph(s)

    buf = io.BytesIO()
    document.save(buf)
    return buf.getvalue()


def render_pdf_bytes(revised_text: str) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=LETTER,
        leftMargin=0.75 * inch,
        rightMargin=0.75 * inch,
        topMargin=0.7 * inch,
        bottomMargin=0.7 * inch,
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("ResTitle", parent=styles["Heading1"], fontSize=16, spaceAfter=4)
    sec_style = ParagraphStyle("ResSec", parent=styles["Heading2"], fontSize=11.5, spaceBefore=8, spaceAfter=3)
    body_style = ParagraphStyle("ResBody", parent=styles["Normal"], fontSize=10, leading=13, spaceAfter=2)

    def _xml_escape(val: str) -> str:
        return val.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

    story: list[Any] = []
    known_headers = {"SUMMARY", "EXPERIENCE", "PROJECTS", "EDUCATION", "SKILLS", "CERTIFICATIONS"}
    for idx, raw in enumerate(revised_text.splitlines()):
        s = raw.strip()
        if not s:
            story.append(Spacer(1, 4))
            continue
        esc = _xml_escape(s)
        if idx == 0:
            story.append(Paragraph(esc, title_style))
        elif s.upper() in known_headers:
            story.append(Paragraph(esc, sec_style))
        elif s.startswith(("-", "*", "•")):
            story.append(Paragraph(f"&bull; {_xml_escape(s.lstrip('-*• ').strip())}", body_style))
        else:
            story.append(Paragraph(esc, body_style))

    doc.build(story)
    return buf.getvalue()


def generate_resume_artifact(
    resume: ParsedResume,
    output_format: str = "latex",
    user_confirmed_skills: list[str] | None = None,
    approved_summary_override: str | None = None,
    approved_bullet_edits: dict[str, str] | None = None,
) -> GeneratedResumeResult:
    fmt = output_format.lower().strip()
    if fmt not in {"latex", "docx", "pdf"}:
        raise ValueError("Unsupported output_format. Choose 'latex', 'docx', or 'pdf'.")

    revised_text, change_log = build_truthful_revised_text(
        resume=resume,
        user_confirmed_skills=user_confirmed_skills,
        approved_summary_override=approved_summary_override,
        approved_bullet_edits=approved_bullet_edits,
    )

    diff_lines = list(
        difflib.unified_diff(
            resume.raw_text.splitlines(),
            revised_text.splitlines(),
            fromfile="original_resume.txt",
            tofile="revised_resume.txt",
            lineterm="",
        )
    )
    diff_unified = "\n".join(diff_lines)

    latex_source: str | None = None
    validation: dict[str, Any] = {}

    if fmt == "latex":
        latex_source, latex_val = render_latex(revised_text)
        raw_bytes = latex_source.encode("utf-8")
        filename = "revised_resume.tex"
        validation = {"format": "latex", **latex_val}
    elif fmt == "docx":
        raw_bytes = render_docx_bytes(revised_text)
        filename = "revised_resume.docx"
        reparsed = parse_resume_bytes(raw_bytes, ".docx")
        validation = {
            "format": "docx",
            "reparse_success": reparsed.parseability.extraction_success,
            "reparse_score": reparsed.parseability.score,
            "reparse_status": reparsed.parseability.status,
            "sections_preserved": reparsed.parseability.sections_detected,
        }
    else:
        raw_bytes = render_pdf_bytes(revised_text)
        filename = "revised_resume.pdf"
        reparsed = parse_resume_bytes(raw_bytes, ".pdf")
        validation = {
            "format": "pdf",
            "reparse_success": reparsed.parseability.extraction_success,
            "reparse_score": reparsed.parseability.score,
            "reparse_status": reparsed.parseability.status,
            "sections_preserved": reparsed.parseability.sections_detected,
        }

    return GeneratedResumeResult(
        output_format=fmt,
        revised_plain_text=revised_text,
        diff_unified=diff_unified,
        change_log=change_log,
        latex_source=latex_source,
        file_base64=base64.b64encode(raw_bytes).decode("ascii"),
        filename=filename,
        validation=validation,
    )
