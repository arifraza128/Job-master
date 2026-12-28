from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.db.database import Base


class ResumeRecord(Base):
    __tablename__ = "resumes"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    file_type: Mapped[str] = mapped_column(String(16), nullable=False)
    sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    is_transient: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    storage_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    extracted_text: Mapped[str] = mapped_column(Text, nullable=False)
    parsed_payload: Mapped[dict] = mapped_column(JSON, nullable=False)
    parseability_payload: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    analyses: Mapped[list["AnalysisRecord"]] = relationship(
        "AnalysisRecord", back_populates="resume", cascade="all, delete-orphan"
    )


class AnalysisRecord(Base):
    __tablename__ = "analyses"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    resume_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("resumes.id", ondelete="CASCADE"), nullable=True
    )
    jd_text: Mapped[str] = mapped_column(Text, nullable=False)
    jd_payload: Mapped[dict] = mapped_column(JSON, nullable=False)
    match_score: Mapped[int] = mapped_column(Integer, nullable=False)
    result_payload: Mapped[dict] = mapped_column(JSON, nullable=False)
    model_version: Mapped[str] = mapped_column(String(64), nullable=False)
    taxonomy_version: Mapped[str] = mapped_column(String(64), nullable=False)
    input_fingerprint: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    resume: Mapped[ResumeRecord | None] = relationship("ResumeRecord", back_populates="analyses")
