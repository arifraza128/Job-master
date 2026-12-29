variable "aws_region" {
  description = "AWS region to deploy the Job Master unified stack"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Short project identifier used for naming AWS resources"
  type        = string
  default     = "job-master"
}

variable "environment" {
  description = "Deployment environment (e.g., prod, staging, dev)"
  type        = string
  default     = "prod"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

# --- Container Image Tags ---
variable "image_tag" {
  description = "Docker image tag pushed to ECR for backend, jobguard, and ats-analyzer"
  type        = string
  default     = "latest"
}

# --- Database Settings (RDS PostgreSQL for ATS Analyzer) ---
variable "ats_db_name" {
  description = "PostgreSQL database name for ATS Analyzer"
  type        = string
  default     = "ats_analyzer"
}

variable "ats_db_username" {
  description = "Master username for RDS PostgreSQL"
  type        = string
  default     = "atsadmin"
}

variable "ats_db_instance_class" {
  description = "RDS instance class (db.t3.micro / db.t4g.micro is Free Tier eligible)"
  type        = string
  default     = "db.t3.micro"
}

# --- ECS Fargate Sizing ---
variable "backend_cpu" {
  description = "Fargate CPU units for Node.js backend (256, 512, 1024)"
  type        = number
  default     = 512
}

variable "backend_memory" {
  description = "Fargate memory (MiB) for Node.js backend"
  type        = number
  default     = 1024
}

variable "jobguard_cpu" {
  description = "Fargate CPU units for JobGuard AI FastAPI"
  type        = number
  default     = 512
}

variable "jobguard_memory" {
  description = "Fargate memory (MiB) for JobGuard AI FastAPI"
  type        = number
  default     = 1024
}

variable "ats_cpu" {
  description = "Fargate CPU units for ATS Analyzer FastAPI"
  type        = number
  default     = 512
}

variable "ats_memory" {
  description = "Fargate memory (MiB) for ATS Analyzer FastAPI"
  type        = number
  default     = 1024
}

variable "mongodb_cpu" {
  description = "Fargate CPU units for MongoDB container (backed by persistent EFS)"
  type        = number
  default     = 512
}

variable "mongodb_memory" {
  description = "Fargate memory (MiB) for MongoDB container"
  type        = number
  default     = 1024
}

# --- Optional Email Credentials for OTP / Password Reset ---
variable "email_user" {
  description = "SMTP / SES email address for OTP and password resets (optional)"
  type        = string
  default     = ""
}

variable "email_password" {
  description = "SMTP / SES password or app password (optional)"
  type        = string
  default     = ""
  sensitive   = true
}

variable "gemini_api_key" {
  description = "Google Gemini API key for Gen AI Chatbot & Resume Bullet Optimizer (optional)"
  type        = string
  default     = ""
  sensitive   = true
}

variable "desired_count" {
  description = "Number of running tasks per application service (set 0 during initial ECR push if desired, then 1)"
  type        = number
  default     = 1
}
