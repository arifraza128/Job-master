# Job Master — 100% AWS Terraform Automation

This Terraform stack deploys the entire unified **Job Master** platform (Admin Portal, Student Portal, JobGuard AI Scanner, and AI Resume ATS Analyzer & Optimizer) **100% on AWS** behind a single HTTPS CloudFront URL.

## Architecture

- **Frontend (React + Vite SPA)**: Private **Amazon S3** bucket + **Amazon CloudFront** (OAC, HTTPS, SPA `index.html` fallback)
- **Unified Single-Origin Routing (CloudFront → ALB)**:
  - `/*` → S3 Frontend
  - `/api/*` → ALB → **ECS Fargate**: Job Master Node.js/Express Backend (`:5000`)
  - `/jobguard-api/*` → ALB → **ECS Fargate**: JobGuard AI FastAPI + scikit-learn models (`:8000`)
  - `/ats-api/*` → ALB → **ECS Fargate**: AI Resume ATS Analyzer FastAPI (`:8001`)
- **Databases**:
  - **MongoDB** on ECS Fargate backed by encrypted **Amazon EFS** (persistent storage) + **AWS Cloud Map** internal DNS (`mongodb.job-master.local:27017`)
  - **Amazon RDS for PostgreSQL 16** (private subnets) for ATS Analyzer
- **Security & Ops**: **Amazon ECR**, **AWS Secrets Manager** (auto-generated `JWT_SECRET` & DB password), **Amazon S3** artifacts bucket, **Amazon CloudWatch** logs, and IAM task roles (including Amazon SES send permission).

## Prerequisites

1. [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) configured (`aws configure`)
2. [Terraform >= 1.5](https://developer.hashicorp.com/terraform/downloads)
3. [Docker Desktop](https://www.docker.com/products/docker-desktop/) running
4. Node.js >= 18

## One-Command Deployment

```powershell
# Optional: customize region/email credentials
Copy-Item infra/terraform/terraform.tfvars.example infra/terraform/terraform.tfvars

# Deploy everything (Terraform + Docker builds/ECR push + ECS launch + S3/CloudFront sync)
powershell -ExecutionPolicy Bypass -File infra/terraform/deploy.ps1
```

## Tear Down Everything (Avoid Ongoing Charges)

```powershell
cd infra/terraform
terraform destroy -auto-approve
```
