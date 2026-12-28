variable "aws_region" {
  description = "AWS region for the data bucket."
  type        = string
  default     = "ap-south-1"
}

variable "bucket_name" {
  description = "Globally unique S3 bucket name for Job Master data."
  type        = string
}

variable "trusted_role_arn" {
  description = "Existing application/pipeline IAM role allowed to access this bucket prefix."
  type        = string
}

variable "data_prefix" {
  description = "Object prefix the pipeline role may read/write."
  type        = string
  default     = "job-master-data/"
}
