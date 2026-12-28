"""Environment-backed configuration without loading secrets from source files."""
import os
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Settings:
    storage_root: str = "data"
    mongodb_uri: str | None = None
    mongodb_database: str = "job_master"
    mongodb_collection: str = "opportunities"
    aws_region: str = "ap-south-1"
    s3_bucket: str | None = None
    s3_prefix: str = "job-master-data"
    link_detector_url: str | None = None
    link_risk_threshold: float = 0.7

    @classmethod
    def from_environment(cls):
        return cls(storage_root=os.getenv("DATA_ENGINEERING_STORAGE", "data"),
            mongodb_uri=os.getenv("MONGODB_URI"), mongodb_database=os.getenv("MONGODB_DATABASE", "job_master"),
            mongodb_collection=os.getenv("MONGODB_OPPORTUNITIES_COLLECTION", "opportunities"),
            aws_region=os.getenv("AWS_REGION", "ap-south-1"), s3_bucket=os.getenv("DATA_ENGINEERING_S3_BUCKET"),
            s3_prefix=os.getenv("DATA_ENGINEERING_S3_PREFIX", "job-master-data"),
            link_detector_url=os.getenv("LINK_DETECTOR_URL"),
            link_risk_threshold=float(os.getenv("LINK_RISK_THRESHOLD", "0.7")))
