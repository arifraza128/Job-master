resource "aws_s3_bucket" "data" {
  bucket        = var.bucket_name
  force_destroy = false
}

resource "aws_s3_bucket_public_access_block" "data" {
  bucket                  = aws_s3_bucket.data.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "data" {
  bucket = aws_s3_bucket.data.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "data" {
  bucket = aws_s3_bucket.data.id
  versioning_configuration {
    status = "Enabled"
  }
}

data "aws_iam_policy_document" "pipeline_access" {
  statement {
    sid       = "ListPipelinePrefix"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.data.arn]
    principals {
      type        = "AWS"
      identifiers = [var.trusted_role_arn]
    }
    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["${trim(var.data_prefix, "/")}/*"]
    }
  }

  statement {
    sid       = "ReadWritePipelinePrefix"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${aws_s3_bucket.data.arn}/${trim(var.data_prefix, "/")}/*"]
    principals {
      type        = "AWS"
      identifiers = [var.trusted_role_arn]
    }
  }
}

resource "aws_s3_bucket_policy" "pipeline_access" {
  bucket = aws_s3_bucket.data.id
  policy = data.aws_iam_policy_document.pipeline_access.json
  depends_on = [aws_s3_bucket_public_access_block.data]
}
