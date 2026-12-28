output "bucket_name" {
  value       = aws_s3_bucket.data.bucket
  description = "Configured private Job Master data bucket."
}

output "bucket_arn" {
  value       = aws_s3_bucket.data.arn
  description = "S3 bucket ARN."
}
