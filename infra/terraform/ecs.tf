resource "aws_ecs_cluster" "main" {
  name = "${local.name_prefix}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# --- CloudWatch Log Groups ---
locals {
  ecs_services = ["mongodb", "backend", "jobguard", "ats-analyzer"]
}

resource "aws_cloudwatch_log_group" "ecs" {
  for_each          = toset(local.ecs_services)
  name              = "/ecs/${local.name_prefix}/${each.key}"
  retention_in_days = 14
}

# --- IAM Roles for ECS Fargate ---
resource "aws_iam_role" "ecs_execution" {
  name = "${local.name_prefix}-ecs-exec-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_execution_managed" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "ecs_execution_secrets" {
  name = "${local.name_prefix}-secrets-read"
  role = aws_iam_role.ecs_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["secretsmanager:GetSecretValue"]
      Resource = [aws_secretsmanager_secret.app_secrets.arn]
    }]
  })
}

resource "aws_iam_role" "ecs_task" {
  name = "${local.name_prefix}-ecs-task-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "ecs_task_s3_ses" {
  name = "${local.name_prefix}-s3-ses-policy"
  role = aws_iam_role.ecs_task.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"]
        Resource = [aws_s3_bucket.artifacts.arn, "${aws_s3_bucket.artifacts.arn}/*"]
      },
      {
        Effect   = "Allow"
        Action   = ["ses:SendEmail", "ses:SendRawEmail"]
        Resource = "*"
      }
    ]
  })
}

# =============================================================================
# 1. MongoDB Service (Persistent via Amazon EFS + Cloud Map Service Discovery)
# =============================================================================
resource "aws_ecs_task_definition" "mongodb" {
  family                   = "${local.name_prefix}-mongodb"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.mongodb_cpu
  memory                   = var.mongodb_memory
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  volume {
    name = "mongodb-data"
    efs_volume_configuration {
      file_system_id     = aws_efs_file_system.mongodb.id
      transit_encryption = "ENABLED"
      authorization_config {
        access_point_id = aws_efs_access_point.mongodb.id
        iam             = "DISABLED"
      }
    }
  }

  container_definitions = jsonencode([{
    name      = "mongodb"
    image     = "public.ecr.aws/docker/library/mongo:7"
    essential = true
    portMappings = [{
      containerPort = 27017
      protocol      = "tcp"
    }]
    mountPoints = [{
      sourceVolume  = "mongodb-data"
      containerPath = "/data/db"
      readOnly      = false
    }]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.ecs["mongodb"].name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "ecs"
      }
    }
  }])
}

resource "aws_ecs_service" "mongodb" {
  name            = "${local.name_prefix}-mongodb"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.mongodb.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = true
  }

  service_registries {
    registry_arn = aws_service_discovery_service.mongodb.arn
  }

  depends_on = [aws_efs_mount_target.mongodb]
}

# =============================================================================
# 2. Job Master Node.js Backend (:5000)
# =============================================================================
resource "aws_ecs_task_definition" "backend" {
  family                   = "${local.name_prefix}-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.backend_cpu
  memory                   = var.backend_memory
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([{
    name      = "backend"
    image     = "${aws_ecr_repository.services["backend"].repository_url}:${var.image_tag}"
    essential = true
    portMappings = [{
      containerPort = 5000
      protocol      = "tcp"
    }]
    environment = [
      { name = "PORT", value = "5000" },
      { name = "NODE_ENV", value = "production" },
      { name = "MONGODB_URI", value = "mongodb://mongodb.${var.project_name}.local:27017/job-master" },
      { name = "FRONTEND_URL", value = "https://${aws_cloudfront_distribution.main.domain_name}" }
    ]
    secrets = [
      { name = "JWT_SECRET", valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:JWT_SECRET::" },
      { name = "EMAIL_USER", valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:EMAIL_USER::" },
      { name = "EMAIL_PASSWORD", valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:EMAIL_PASSWORD::" },
      { name = "GEMINI_API_KEY", valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:GEMINI_API_KEY::" }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.ecs["backend"].name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "ecs"
      }
    }
  }])
}

resource "aws_ecs_service" "backend" {
  name            = "${local.name_prefix}-backend"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "backend"
    container_port   = 5000
  }

  depends_on = [aws_lb_listener_rule.backend, aws_ecs_service.mongodb]
}

# =============================================================================
# 3. JobGuard AI FastAPI Service (:8000)
# =============================================================================
resource "aws_ecs_task_definition" "jobguard" {
  family                   = "${local.name_prefix}-jobguard"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.jobguard_cpu
  memory                   = var.jobguard_memory
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([{
    name      = "jobguard"
    image     = "${aws_ecr_repository.services["jobguard"].repository_url}:${var.image_tag}"
    essential = true
    portMappings = [{
      containerPort = 8000
      protocol      = "tcp"
    }]
    environment = [
      { name = "ARTIFACTS_BUCKET", value = aws_s3_bucket.artifacts.bucket }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.ecs["jobguard"].name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "ecs"
      }
    }
  }])
}

resource "aws_ecs_service" "jobguard" {
  name            = "${local.name_prefix}-jobguard"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.jobguard.arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.jobguard.arn
    container_name   = "jobguard"
    container_port   = 8000
  }

  depends_on = [aws_lb_listener_rule.jobguard]
}

# =============================================================================
# 4. AI Resume ATS Analyzer FastAPI Service (:8001)
# =============================================================================
resource "aws_ecs_task_definition" "ats" {
  family                   = "${local.name_prefix}-ats-analyzer"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.ats_cpu
  memory                   = var.ats_memory
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([{
    name      = "ats-analyzer"
    image     = "${aws_ecr_repository.services["ats-analyzer"].repository_url}:${var.image_tag}"
    essential = true
    portMappings = [{
      containerPort = 8001
      protocol      = "tcp"
    }]
    environment = [
      { name = "CORS_ORIGINS", value = "https://${aws_cloudfront_distribution.main.domain_name}" },
      { name = "ARTIFACTS_BUCKET", value = aws_s3_bucket.artifacts.bucket }
    ]
    secrets = [
      { name = "DATABASE_URL", valueFrom = "${aws_secretsmanager_secret.app_secrets.arn}:ATS_DATABASE_URL::" }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.ecs["ats-analyzer"].name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "ecs"
      }
    }
  }])
}

resource "aws_ecs_service" "ats" {
  name            = "${local.name_prefix}-ats-analyzer"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.ats.arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.ats.arn
    container_name   = "ats-analyzer"
    container_port   = 8001
  }

  depends_on = [aws_lb_listener_rule.ats, aws_db_instance.ats_postgres]
}
