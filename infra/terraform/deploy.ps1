<#
.SYNOPSIS
  End-to-end 100% AWS deployment for Job Master (Frontend + Node Backend + MongoDB + JobGuard AI + ATS Analyzer + RDS).
.REQUIREMENTS
  - AWS CLI v2 configured (`aws configure`)
  - Terraform >= 1.5
  - Docker Desktop running
  - Node.js >= 18
#>
$ErrorActionPreference = "Stop"

$tfDir   = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoDir = Resolve-Path (Join-Path $tfDir "..\..")

Write-Host "=== Step 1/5: Provisioning base AWS infrastructure (VPC, ECR, S3, CloudFront, RDS, EFS, ALB, ECS) ===" -ForegroundColor Cyan
Push-Location $tfDir
terraform init
terraform apply -auto-approve -var="desired_count=0"

$region       = terraform output -raw aws_region
$frontendBkt  = terraform output -raw frontend_s3_bucket
$cfDistId     = terraform output -raw cloudfront_distribution_id
$clusterName  = terraform output -raw ecs_cluster_name
$ecrJson      = terraform output -json ecr_repository_urls | ConvertFrom-Json
$backendRepo  = $ecrJson.backend
$jobguardRepo = $ecrJson.jobguard
$atsRepo      = $ecrJson."ats-analyzer"
$registryHost = ($backendRepo -split "/")[0]
Pop-Location

Write-Host "`n=== Step 2/5: Logging into Amazon ECR ($registryHost) ===" -ForegroundColor Cyan
aws ecr get-login-password --region $region | docker login --username AWS --password-stdin $registryHost

Write-Host "`n=== Step 3/5: Building & pushing all 3 Docker images to ECR ===" -ForegroundColor Cyan
Push-Location $repoDir

Write-Host "-> Building & pushing Job Master Node Backend..." -ForegroundColor Yellow
docker build -t "${backendRepo}:latest" ./backend
docker push "${backendRepo}:latest"

Write-Host "-> Building & pushing JobGuard AI..." -ForegroundColor Yellow
docker build -f ./Dockerfile.jobguard -t "${jobguardRepo}:latest" .
docker push "${jobguardRepo}:latest"

Write-Host "-> Building & pushing AI Resume ATS Analyzer..." -ForegroundColor Yellow
docker build -f ./services/ats_analyzer/Dockerfile -t "${atsRepo}:latest" ./services/ats_analyzer
docker push "${atsRepo}:latest"

Write-Host "`n=== Step 4/5: Starting all ECS Fargate services ===" -ForegroundColor Cyan
Push-Location $tfDir
terraform apply -auto-approve -var="desired_count=1"
$appUrl = terraform output -raw app_url
Pop-Location

Write-Host "`n=== Step 5/5: Building Unified Frontend & deploying to S3 + CloudFront ===" -ForegroundColor Cyan
Push-Location (Join-Path $repoDir "frontend")
npm install
npm run build
aws s3 sync ./dist "s3://${frontendBkt}" --delete --region $region
aws cloudfront create-invalidation --distribution-id $cfDistId --paths "/*" | Out-Null
Pop-Location
Pop-Location

Write-Host "`n================================================================" -ForegroundColor Green
Write-Host " Deployment Complete! Your 100% AWS Unified Portal is live at:" -ForegroundColor Green
Write-Host "   $appUrl" -ForegroundColor White
Write-Host "================================================================" -ForegroundColor Green
Write-Host "Note: ECS Fargate tasks may take 1-2 minutes to pass ALB health checks on first boot." -ForegroundColor Gray
