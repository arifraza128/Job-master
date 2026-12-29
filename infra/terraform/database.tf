# --- Auto-generated Secrets ---
resource "random_password" "ats_db_password" {
  length           = 24
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "random_password" "jwt_secret" {
  length  = 48
  special = false
}

resource "aws_secretsmanager_secret" "app_secrets" {
  name_prefix             = "${local.name_prefix}-secrets-"
  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "app_secrets" {
  secret_id = aws_secretsmanager_secret.app_secrets.id
  secret_string = jsonencode({
    JWT_SECRET       = random_password.jwt_secret.result
    ATS_DATABASE_URL = "postgresql+psycopg://${var.ats_db_username}:${urlencode(random_password.ats_db_password.result)}@${aws_db_instance.ats_postgres.endpoint}/${var.ats_db_name}"
    EMAIL_USER       = var.email_user
    EMAIL_PASSWORD   = var.email_password
    GEMINI_API_KEY   = var.gemini_api_key
  })
}

# --- Amazon RDS PostgreSQL (for ATS Resume Analyzer) ---
resource "aws_db_subnet_group" "rds" {
  name       = "${local.name_prefix}-rds-subnets"
  subnet_ids = aws_subnet.private[*].id
}

resource "aws_db_instance" "ats_postgres" {
  identifier              = "${local.name_prefix}-ats-db"
  engine                  = "postgres"
  engine_version          = "16"
  instance_class          = var.ats_db_instance_class
  allocated_storage       = 20
  storage_type            = "gp3"
  storage_encrypted       = true
  db_name                 = var.ats_db_name
  username                = var.ats_db_username
  password                = random_password.ats_db_password.result
  db_subnet_group_name    = aws_db_subnet_group.rds.name
  vpc_security_group_ids  = [aws_security_group.rds.id]
  publicly_accessible     = false
  multi_az                = false
  skip_final_snapshot     = true
  deletion_protection     = false
  backup_retention_period = 7
}

# --- Amazon EFS (Persistent Storage for MongoDB on ECS Fargate) ---
resource "aws_efs_file_system" "mongodb" {
  creation_token = "${local.name_prefix}-mongodb-efs"
  encrypted      = true

  tags = {
    Name = "${local.name_prefix}-mongodb-efs"
  }
}

resource "aws_efs_mount_target" "mongodb" {
  count           = 2
  file_system_id  = aws_efs_file_system.mongodb.id
  subnet_id       = aws_subnet.public[count.index].id
  security_groups = [aws_security_group.efs.id]
}

resource "aws_efs_access_point" "mongodb" {
  file_system_id = aws_efs_file_system.mongodb.id

  posix_user {
    gid = 999
    uid = 999
  }

  root_directory {
    path = "/mongodb"
    creation_info {
      owner_gid   = 999
      owner_uid   = 999
      permissions = "0755"
    }
  }
}

# --- AWS Cloud Map Private DNS (mongodb.jobmaster.local) ---
resource "aws_service_discovery_private_dns_namespace" "internal" {
  name        = "${var.project_name}.local"
  description = "Internal service discovery for ${local.name_prefix}"
  vpc         = aws_vpc.main.id
}

resource "aws_service_discovery_service" "mongodb" {
  name = "mongodb"

  dns_config {
    namespace_id = aws_service_discovery_private_dns_namespace.internal.id

    dns_records {
      ttl  = 10
      type = "A"
    }

    routing_policy = "MULTIVALUE"
  }

  health_check_custom_config {
    failure_threshold = 1
  }
}
