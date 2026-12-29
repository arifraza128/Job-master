# Agile Methodology Documentation — Job Master Unified Platform

## 1. Agile Framework & Team Roles
Job Master was developed using **Scrum (2-week Sprints)** with feature-branch Git workflows (`dinesh`, `jayanth`, `arif`, `atsscorechecker`, `Kusuma`, integrated into `main`), Pull Request reviews, automated testing, and Continuous Deployment to AWS.

| Role | Contributor / Branch | Primary Responsibilities |
| :--- | :--- | :--- |
| **Product Owner & Cloud/AI Lead** | Arif (`arif`, `main`) | JobGuard AI fraud detection ML models, unified portal integration, Gemini Gen AI, 100% AWS Terraform DevOps |
| **Frontend Lead** | Dinesh (`dinesh`) | React/TypeScript Student & Admin Portal UI, dashboards, navigation, responsive design |
| **Backend & QA Lead** | Jayanth (`jayanth`) | Node.js/Express REST API, MongoDB schemas, JWT/OTP auth, Automated Test Suite & QA Report |
| **AI/ML & ATS Lead** | ATS Team (`atsscorechecker`, `Kusuma`) | AI Resume ATS Analyzer & Optimizer (MLDLC pipeline, O*NET/ESCO taxonomy, truthful LaTeX/DOCX/PDF regeneration, pytest suite) |

---

## 2. Product Backlog & User Stories

| ID | User Story | Priority | Story Points | Sprint | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **US-01** | As a student/admin, I want to register with Gmail OTP verification and JWT login so my account is secure. | P0 | 8 | Sprint 1 | Done |
| **US-02** | As an admin, I want to post and manage Jobs, Competitions, Certifications, Events, and Problem Statements. | P0 | 8 | Sprint 1 | Done |
| **US-03** | As a student, I want to browse, filter, save, and apply to opportunities from a unified dashboard. | P0 | 8 | Sprint 1 | Done |
| **US-04** | As an admin/student, I want to scan any job URL with AI to detect phishing/fake job postings and extract structured job details. | P0 | 13 | Sprint 2 | Done |
| **US-05** | As a student, I want to upload my resume (PDF/DOCX/TXT) against a JD to get an evidence-based ATS match score, parseability report, and truthful optimized resume. | P0 | 13 | Sprint 3 | Done |
| **US-06** | As a user, I want all portals (Student, Admin, JobGuard AI, ATS Analyzer) integrated into one single UI with seamless cross-tool handoffs. | P0 | 8 | Sprint 4 | Done |
| **US-07** | As a student, I want a Gemini Gen AI Career Assistant and truthful Resume Bullet Optimizer using optimized v2 prompts. | P1 | 5 | Sprint 4 | Done |
| **US-08** | As a DevOps engineer, I want 100% AWS Infrastructure-as-Code (Terraform + CodeBuild + ECS Fargate + RDS + EFS + S3/CloudFront) with one-command deploy & destroy. | P0 | 13 | Sprint 4 | Done |

---

## 3. Sprint Execution & Velocity

| Sprint | Duration | Key Deliverables | Planned Points | Completed Points |
| :--- | :---: | :--- | :---: | :---: |
| **Sprint 1** | Weeks 1–2 | MERN Student/Admin Portal, JWT + RBAC + Gmail OTP Auth, MongoDB CRUD APIs | 24 | 24 |
| **Sprint 2** | Weeks 3–4 | JobGuard AI (`HistGradientBoosting` on 783k URLs + TF-IDF `LogisticRegression` on 17.8k EMSCAD jobs), FastAPI backend | 13 | 13 |
| **Sprint 3** | Weeks 5–6 | AI Resume ATS Analyzer (40k domain + 3k match pairs, Calibrated GBDT, PostgreSQL/SQLAlchemy, pytest suite, QA reports) | 13 | 13 |
| **Sprint 4** | Weeks 7–8 | Unified UI integration (`/job-scanner`, `/ats-analyzer`), Gemini Gen AI + Prompt Optimization, 100% AWS Terraform + CodeBuild deployment | 26 | 26 |
| **Total** | **8 Weeks** | **Full Unified Production Platform on AWS** | **76** | **76 (100%)** |

---

## 4. Definition of Done (DoD)
A User Story is marked **Done** only when:
1. Code is merged into `main` via Git with clean TypeScript (`tsc --noEmit`) and Vite production builds (`vite build`).
2. Automated tests pass (`npm test` for backend/frontend + `pytest` for ATS Analyzer) and QA evidence is recorded.
3. Security controls are verified (JWT auth, RBAC role guards, input validation, Secrets Manager — no hardcoded secrets).
4. ML models pass their release gate and calibration checks (`accuracy_report.json`, `metrics_report.json`).
5. Infrastructure validates cleanly (`terraform validate`) and live `/health` endpoints return `200 OK` on AWS CloudFront.

---

## 5. Sprint Retrospectives (Key Improvements Made)
- **Sprint 2 → 3**: Eliminated data leakage in ATS evaluation by switching from random splits to `GroupShuffleSplit` by resume ID.
- **Sprint 3 → 4**: Eliminated CORS issues and fragmented Render/Netlify links by unifying all 3 backends behind a single AWS CloudFront + ALB origin (`/api/*`, `/jobguard-api/*`, `/ats-api/*`).
- **Sprint 4 Production Hardening**:
  - Replaced local Docker build dependency with **AWS CodeBuild** for 100% cloud-native deployments.
  - Added `psycopg[binary]` for Amazon RDS PostgreSQL 16 compatibility.
  - Raised Express JSON payload limit to `15mb` for base64 event image uploads and replaced CloudFront global 403/404 error overrides with a dedicated `spa_rewrite` CloudFront Function so API JSON errors are preserved.
