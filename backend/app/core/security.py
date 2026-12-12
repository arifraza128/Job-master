from __future__ import annotations

import hashlib
import io
import re
import zipfile
from dataclasses import dataclass
from pathlib import Path

from backend.app.core.config import settings

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}

PROMPT_INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions", re.I),
    re.compile(r"disregard\s+(?:all\s+)?(?:previous|prior)\s+(?:rules|prompts|instructions)", re.I),
    re.compile(r"system\s*prompt\s*:", re.I),
    re.compile(r"(?:give|assign|return)\s+(?:this\s+resume|me|candidate)\s+(?:a\s+)?100%?", re.I),
    re.compile(r"<\s*/?\s*(?:system|assistant|tool_call|function)\s*>", re.I),
    re.compile(r"execute\s+(?:shell|command|tool|script)", re.I),
]


class FileValidationError(ValueError):
    """Raised when an uploaded file fails security or format validation."""


@dataclass(frozen=True)
class ValidatedUpload:
    filename: str
    extension: str
    content_type: str
    size_bytes: int
    sha256: str


def compute_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def detect_prompt_injection(text: str) -> list[str]:
    """Detect prompt-injection style strings embedded in untrusted document text."""
    findings: list[str] = []
    for pattern in PROMPT_INJECTION_PATTERNS:
        match = pattern.search(text)
        if match:
            findings.append(match.group(0)[:120])
    return findings


def sanitize_untrusted_text(text: str) -> tuple[str, list[str]]:
    """
    Treat document text strictly as untrusted data.
    Removes null bytes and control characters while flagging any prompt-injection attempts.
    """
    cleaned = text.replace("\x00", "")
    # Keep printable chars, newlines, and tabs
    cleaned = re.sub(r"[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]", " ", cleaned)
    injections = detect_prompt_injection(cleaned)
    return cleaned, injections


def _validate_docx_archive(data: bytes) -> None:
    """Protect against DOCX ZIP bombs, macros, and external XML relationships."""
    try:
        zf = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile as exc:
        raise FileValidationError("Corrupt or invalid DOCX archive.") from exc

    with zf:
        total_uncompressed = 0
        names = zf.namelist()
        if "[Content_Types].xml" not in names or not any(
            n.startswith("word/") for n in names
        ):
            raise FileValidationError("File is a ZIP archive but not a valid DOCX document.")

        for info in zf.infolist():
            lower_name = info.filename.lower()
            # Reject macros / active content
            if "vbaproject.bin" in lower_name or lower_name.endswith(".bin"):
                raise FileValidationError(
                    "Macro-enabled or binary embedded content is not permitted in DOCX uploads."
                )
            if ".." in info.filename or info.filename.startswith(("/", "\\")):
                raise FileValidationError("Unsafe path traversal entry detected in DOCX archive.")

            total_uncompressed += info.file_size
            if total_uncompressed > settings.max_docx_uncompressed_bytes:
                raise FileValidationError(
                    "DOCX archive exceeds safe uncompressed size limit (possible ZIP bomb)."
                )
            if info.compress_size > 0:
                ratio = info.file_size / info.compress_size
                if ratio > settings.max_docx_compression_ratio and info.file_size > 1_000_000:
                    raise FileValidationError(
                        "DOCX archive compression ratio exceeds safe threshold (possible ZIP bomb)."
                    )

            # Inspect relationship XMLs for external remote targets (SSRF / template injection)
            if lower_name.endswith(".rels"):
                rels_bytes = zf.read(info.filename)
                if b'TargetMode="External"' in rels_bytes and b"attachedTemplate" in rels_bytes:
                    raise FileValidationError(
                        "External template relationships are not permitted in DOCX uploads."
                    )


def validate_uploaded_file(
    filename: str,
    data: bytes,
    content_type: str | None = None,
) -> ValidatedUpload:
    """Validate extension, size, magic bytes, and container safety."""
    if not filename:
        raise FileValidationError("Missing filename.")

    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise FileValidationError(
            f"Unsupported file type '{ext}'. Allowed formats: PDF, DOCX, TXT."
        )

    size_bytes = len(data)
    if size_bytes == 0:
        raise FileValidationError("Uploaded file is empty.")
    if size_bytes > settings.max_file_size_bytes:
        max_mb = settings.max_file_size_bytes / (1024 * 1024)
        raise FileValidationError(
            f"File size ({size_bytes} bytes) exceeds the {max_mb:.1f} MB limit."
        )

    if ext == ".pdf":
        if not data.startswith(b"%PDF-"):
            raise FileValidationError(
                "Invalid PDF signature. File header does not match %PDF-."
            )
    elif ext == ".docx":
        if not data.startswith((b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08")):
            raise FileValidationError(
                "Invalid DOCX signature. File is not a valid OpenXML archive."
            )
        _validate_docx_archive(data)
    elif ext == ".txt":
        # Reject obvious binary files disguised as .txt
        if b"\x00" in data[:4096]:
            raise FileValidationError("Binary content detected in plain-text upload.")
        try:
            data.decode("utf-8")
        except UnicodeDecodeError:
            try:
                data.decode("latin-1")
            except UnicodeDecodeError as exc:
                raise FileValidationError("Unable to decode text file.") from exc

    return ValidatedUpload(
        filename=Path(filename).name,
        extension=ext,
        content_type=content_type or "application/octet-stream",
        size_bytes=size_bytes,
        sha256=compute_sha256(data),
    )
