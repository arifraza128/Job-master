from __future__ import annotations

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "AI Resume ATS Analyzer & Optimizer"
    app_version: str = "0.1.0"
    api_prefix: str = "/api/v1"

    # Storage & privacy defaults
    database_url: str = "sqlite:///./ats_analyzer.db"
    default_transient: bool = True
    temp_upload_dir: str = "./tmp_uploads"

    # Upload security limits
    max_file_size_bytes: int = 5 * 1024 * 1024  # 5 MB
    max_pdf_pages: int = 20
    max_docx_uncompressed_bytes: int = 25 * 1024 * 1024  # 25 MB
    max_docx_compression_ratio: float = 100.0
    max_jd_chars: int = 50_000
    min_jd_chars: int = 40

    # Rate limiting (requests per minute per client IP)
    rate_limit_per_minute: int = 60

    # CORS
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"

    # Versioned ML / taxonomy metadata
    model_version: str = "hybrid-baseline-0.1.0"
    taxonomy_version: str = "onet-esco-curated-1.0.0"
    model_artifacts_dir: str = "./ml/models/artifacts"

    @property
    def normalized_database_url(self) -> str:
        url = self.database_url
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg://", 1)
        if url.startswith("postgresql://") and "+psycopg" not in url:
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def temp_dir_path(self) -> Path:
        p = Path(self.temp_upload_dir)
        p.mkdir(parents=True, exist_ok=True)
        return p


settings = Settings()
