<#
.SYNOPSIS
  100% Cloud-Native AWS deployment for Job Master (NO local Docker required!).
  Uses Terraform + AWS CodeBuild (builds all 3 Docker images in the cloud) + ECS Fargate + RDS + EFS + S3 + CloudFront.
#>
$ErrorActionPreference = "Stop"

$tfDir   = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoDir = (Resolve-Path (Join-Path $tfDir "..\..")).Path

Write-Host "=== Step 1/5: Provisioning AWS infrastructure (VPC, ECR, CodeBuild, S3, CloudFront, RDS, EFS, ALB, ECS) ===" -ForegroundColor Cyan
Push-Location $tfDir
terraform init
terraform apply -auto-approve -var="desired_count=0"

$region         = terraform output -raw aws_region
$frontendBkt    = terraform output -raw frontend_s3_bucket
$artifactsBkt   = terraform output -raw artifacts_s3_bucket
$cfDistId       = terraform output -raw cloudfront_distribution_id
$clusterName    = terraform output -raw ecs_cluster_name
$codebuildProj  = terraform output -raw codebuild_project_name
Pop-Location

Write-Host "`n=== Step 2/5: Packaging backend & AI source code and uploading to S3 for AWS CodeBuild ===" -ForegroundColor Cyan
$zipPath = Join-Path $env:TEMP "job-master-codebuild-source.zip"
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }

Push-Location $repoDir
# Use git archive so node_modules, .git, .terraform, and dist are automatically excluded!
git archive --format=zip -o $zipPath HEAD
aws s3 cp $zipPath "s3://${artifactsBkt}/codebuild/source.zip" --region $region
Remove-Item $zipPath -Force
Pop-Location

Write-Host "`n=== Step 3/5: Building & pushing all 3 Docker images in AWS CodeBuild (no local Docker needed) ===" -ForegroundColor Cyan
$buildId = aws codebuild start-build --project-name $codebuildProj --region $region --query "build.id" --output text
Write-Host "Started CodeBuild job: $buildId" -ForegroundColor Yellow

while ($true) {
  Start-Sleep -Seconds 15
  $status = aws codebuild batch-get-builds --ids $buildId --region $region --query "builds[0].buildStatus" --output text
  $phase  = aws codebuild batch-get-builds --ids $buildId --region $region --query "builds[0].currentPhase" --output text
  Write-Host "  [CodeBuild] Status: $status | Phase: $phase" -ForegroundColor Gray
  if ($status -eq "SUCCEEDED") {
    Write-Host "All 3 Docker images built and pushed to ECR!" -ForegroundColor Green
    break
  }
  if ($status -ne "IN_PROGRESS") {
    throw "CodeBuild failed with status: $status. Check AWS Console -> CodeBuild -> $codebuildProj for logs."
  }
}

Write-Host "`n=== Step 4/5: Starting / updating all ECS Fargate services ===" -ForegroundColor Cyan
Push-Location $tfDir
terraform apply -auto-approve -var="desired_count=1"
$appUrl = terraform output -raw app_url
Pop-Location

foreach ($svc in @("job-master-prod-backend", "job-master-prod-jobguard", "job-master-prod-ats-analyzer")) {
  aws ecs update-service --cluster $clusterName --service $svc --force-new-deployment --region $region | Out-Null
}

Write-Host "`n=== Step 5/5: Building Unified Frontend & deploying to S3 + CloudFront ===" -ForegroundColor Cyan
Push-Location (Join-Path $repoDir "frontend")
npm install
npm run build
aws s3 sync ./dist "s3://${frontendBkt}" --delete --region $region
aws cloudfront create-invalidation --distribution-id $cfDistId --paths "/*" | Out-Null
Pop-Location

Write-Host "`n================================================================" -ForegroundColor Green
Write-Host " Deployment Complete! Your 100% AWS Unified Portal is live at:" -ForegroundColor Green
Write-Host "   $appUrl" -ForegroundColor White
Write-Host "================================================================" -ForegroundColor Green
Write-Host "Note: Wait ~2 minutes for ECS Fargate tasks to pass ALB health checks." -ForegroundColor Gray
