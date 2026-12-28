output "app_url" {
  description = "Unified HTTPS URL for Job Master (Admin + Student Portal, JobGuard AI, ATS Analyzer)"
  value       = "https://${aws_cloudfront_distribution.main.domain_name}"
}

output "cloudfront_distribution_id" {
  description = "CloudFront Distribution ID (for cache invalidation)"
  value       = aws_cloudfront_distribution.main.id
}

output "frontend_s3_bucket" {
  description = "S3 bucket storing the unified React/Vite frontend build"
  value       = aws_s3_bucket.frontend.bucket
}

output "artifacts_s3_bucket" {
  description = "S3 bucket for resume uploads and ML model artifacts"
  value       = aws_s3_bucket.artifacts.bucket
}

output "alb_dns_name" {
  description = "Application Load Balancer DNS name"
  value       = aws_lb.main.dns_name
}

output "ecs_cluster_name" {
  description = "ECS Fargate Cluster name"
  value       = aws_ecs_cluster.main.name
}

output "ecr_repository_urls" {
  description = "ECR repository URLs for backend, jobguard, and ats-analyzer"
  value       = { for k, v in aws_ecr_repository.services : k => v.repository_url }
}

output "ats_rds_endpoint" {
  description = "RDS PostgreSQL endpoint for ATS Analyzer"
  value       = aws_db_instance.ats_postgres.endpoint
}

output "aws_region" {
  description = "Deployed AWS region"
  value       = var.aws_region
}

output "codebuild_project_name" {
  description = "AWS CodeBuild project that builds and pushes all 3 Docker images to ECR"
  value       = aws_codebuild_project.images.name
}
