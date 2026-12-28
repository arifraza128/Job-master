"""Optional S3 JSONL storage adapter. It creates no AWS resources."""
import json
from datetime import datetime, timezone
from io import BytesIO
from .storage import json_default


class S3StorageError(RuntimeError):
    pass


class S3JsonlStorage:
    def __init__(self, bucket, *, prefix="job-master-data", client=None, region_name=None):
        if not bucket:
            raise ValueError("An S3 bucket name is required")
        if client is None:
            try:
                import boto3
            except ImportError as exc:
                raise RuntimeError("Install boto3 to use S3 storage") from exc
            client = boto3.client("s3", region_name=region_name)
        self.client, self.bucket, self.prefix = client, bucket, prefix.strip("/")

    def write(self, records, *, source_id, run_id, layer="bronze"):
        now = datetime.now(timezone.utc)
        key = f"{self.prefix}/{layer}/opportunities/year={now:%Y}/month={now:%m}/day={now:%d}/source={source_id}/run={run_id}.jsonl"
        body = "".join(json.dumps(record, default=json_default, ensure_ascii=False) + "\n" for record in records).encode("utf-8")
        try:
            self.client.put_object(Bucket=self.bucket, Key=key, Body=BytesIO(body), ContentType="application/x-ndjson")
        except Exception as exc:
            raise S3StorageError(f"S3 write failed for {key}: {type(exc).__name__}") from exc
        return f"s3://{self.bucket}/{key}"

    def write_opportunities(self, records, *, source_id, run_id, layer):
        return self.write((record.to_dict() if hasattr(record, "to_dict") else record for record in records),
                          source_id=source_id, run_id=run_id, layer=layer)
