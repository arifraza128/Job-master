# =============================================================================
# AWS CodeBuild — Builds & pushes all 3 Docker images to ECR in the cloud
# (No local Docker installation required!)
# =============================================================================

resource "aws_iam_role" "codebuild" {
  name = "${local.name_prefix}-codebuild-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "codebuild.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "codebuild" {
  name = "${local.name_prefix}-codebuild-policy"
  role = aws_iam_role.codebuild.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:GetObjectVersion", "s3:GetBucketLocation", "s3:ListBucket"]
        Resource = [aws_s3_bucket.artifacts.arn, "${aws_s3_bucket.artifacts.arn}/*"]
      },
      {
        Effect   = "Allow"
        Action   = ["ecr:GetAuthorizationToken"]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "ecr:BatchCheckLayerAvailability",
          "ecr:CompleteLayerUpload",
          "ecr:InitiateLayerUpload",
          "ecr:PutImage",
          "ecr:UploadLayerPart"
        ]
        Resource = [for r in aws_ecr_repository.services : r.arn]
      }
    ]
  })
}

resource "aws_codebuild_project" "images" {
  name          = "${local.name_prefix}-image-builder"
  description   = "Builds and pushes backend, jobguard, and ats-analyzer Docker images to ECR"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 30

  artifacts {
    type = "NO_ARTIFACTS"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_MEDIUM"
    image                       = "aws/codebuild/standard:7.0"
    type                        = "LINUX_CONTAINER"
    privileged_mode             = true
    image_pull_credentials_type = "CODEBUILD"

    environment_variable {
      name  = "AWS_DEFAULT_REGION"
      value = var.aws_region
    }
    environment_variable {
      name  = "BACKEND_REPO"
      value = aws_ecr_repository.services["backend"].repository_url
    }
    environment_variable {
      name  = "JOBGUARD_REPO"
      value = aws_ecr_repository.services["jobguard"].repository_url
    }
    environment_variable {
      name  = "ATS_REPO"
      value = aws_ecr_repository.services["ats-analyzer"].repository_url
    }
    environment_variable {
      name  = "IMAGE_TAG"
      value = var.image_tag
    }
  }

  source {
    type     = "S3"
    location = "${aws_s3_bucket.artifacts.bucket}/codebuild/source.zip"
    buildspec = <<-EOT
      version: 0.2
      phases:
        pre_build:
          commands:
            - echo Logging in to Amazon ECR...
            - REGISTRY=$(echo $BACKEND_REPO | cut -d'/' -f1)
            - aws ecr get-login-password --region $AWS_DEFAULT_REGION | docker login --username AWS --password-stdin $REGISTRY
        build:
          commands:
            - echo Building Job Master Node Backend...
            - docker build -t $BACKEND_REPO:$IMAGE_TAG ./backend
            - docker push $BACKEND_REPO:$IMAGE_TAG
            - echo Building JobGuard AI...
            - docker build -f ./Dockerfile.jobguard -t $JOBGUARD_REPO:$IMAGE_TAG .
            - docker push $JOBGUARD_REPO:$IMAGE_TAG
            - echo Building AI Resume ATS Analyzer...
            - docker build -f ./services/ats_analyzer/Dockerfile -t $ATS_REPO:$IMAGE_TAG ./services/ats_analyzer
            - docker push $ATS_REPO:$IMAGE_TAG
        post_build:
          commands:
            - echo All 3 Docker images built and pushed successfully!
    EOT
  }
}
