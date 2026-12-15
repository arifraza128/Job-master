from __future__ import annotations

import re
from dataclasses import dataclass

from backend.app.core.config import settings


@dataclass(frozen=True)
class SkillEntry:
    skill_id: str
    canonical_name: str
    category: str
    domain: str
    synonyms: tuple[str, ...]


# Curated O*NET / ESCO-aligned skill taxonomy (versioned)
SKILL_TAXONOMY: tuple[SkillEntry, ...] = (
    # Programming Languages
    SkillEntry("SK_PYTHON", "Python", "programming_language", "software_ml", ("python", "python3", "py")),
    SkillEntry("SK_JAVA", "Java", "programming_language", "software", ("java", "jdk", "jvm")),
    SkillEntry("SK_JS", "JavaScript", "programming_language", "web", ("javascript", "js", "ecmascript", "es6")),
    SkillEntry("SK_TS", "TypeScript", "programming_language", "web", ("typescript", "ts")),
    SkillEntry("SK_CPP", "C++", "programming_language", "software", ("c++", "cpp")),
    SkillEntry("SK_CSHARP", "C#", "programming_language", "software", ("c#", "csharp", ".net", "dotnet")),
    SkillEntry("SK_GO", "Go", "programming_language", "software", ("golang", "go lang")),
    SkillEntry("SK_RUST", "Rust", "programming_language", "software", ("rust", "rustlang")),
    SkillEntry("SK_SQL", "SQL", "data", "data_software", ("sql", "structured query language", "t-sql", "pl/sql")),
    SkillEntry("SK_R", "R", "data", "data_science", ("r programming", "rstudio")),
    SkillEntry("SK_BASH", "Bash / Shell", "devops", "software", ("bash", "shell scripting", "linux shell")),

    # Backend & Web Frameworks
    SkillEntry("SK_FASTAPI", "FastAPI", "framework", "backend", ("fastapi", "fast api")),
    SkillEntry("SK_DJANGO", "Django", "framework", "backend", ("django", "django rest framework", "drf")),
    SkillEntry("SK_FLASK", "Flask", "framework", "backend", ("flask",)),
    SkillEntry("SK_SPRING", "Spring Boot", "framework", "backend", ("spring boot", "spring framework", "springboot")),
    SkillEntry("SK_NODE", "Node.js", "framework", "backend", ("node.js", "nodejs", "express.js", "expressjs")),
    SkillEntry("SK_REACT", "React", "framework", "frontend", ("react", "react.js", "reactjs")),
    SkillEntry("SK_NEXTJS", "Next.js", "framework", "frontend", ("next.js", "nextjs")),
    SkillEntry("SK_ANGULAR", "Angular", "framework", "frontend", ("angular", "angularjs")),
    SkillEntry("SK_VUE", "Vue.js", "framework", "frontend", ("vue", "vue.js", "vuejs")),
    SkillEntry("SK_REST", "REST APIs", "architecture", "backend", ("rest api", "rest apis", "restful", "restful api", "restful apis")),
    SkillEntry("SK_GRAPHQL", "GraphQL", "architecture", "backend", ("graphql",)),
    SkillEntry("SK_MICROSERVICES", "Microservices", "architecture", "backend", ("microservices", "microservice")),

    # Databases & Messaging
    SkillEntry("SK_POSTGRES", "PostgreSQL", "database", "data_software", ("postgresql", "postgres", "psql")),
    SkillEntry("SK_MYSQL", "MySQL", "database", "data_software", ("mysql", "mariadb")),
    SkillEntry("SK_MONGODB", "MongoDB", "database", "data_software", ("mongodb", "mongo")),
    SkillEntry("SK_REDIS", "Redis", "database", "backend", ("redis",)),
    SkillEntry("SK_ELASTIC", "Elasticsearch", "database", "backend", ("elasticsearch", "opensearch")),
    SkillEntry("SK_KAFKA", "Apache Kafka", "data_engineering", "data", ("kafka", "apache kafka")),
    SkillEntry("SK_SPARK", "Apache Spark", "data_engineering", "data", ("spark", "apache spark", "pyspark")),
    SkillEntry("SK_AIRFLOW", "Apache Airflow", "data_engineering", "data", ("airflow", "apache airflow")),
    SkillEntry("SK_SNOWFLAKE", "Snowflake", "data_engineering", "data", ("snowflake",)),

    # ML, NLP & Data Science
    SkillEntry("SK_PANDAS", "pandas", "ml_data", "ml_data", ("pandas",)),
    SkillEntry("SK_NUMPY", "NumPy", "ml_data", "ml_data", ("numpy",)),
    SkillEntry("SK_SKLEARN", "scikit-learn", "ml_data", "ml_data", ("scikit-learn", "sklearn", "scikit learn")),
    SkillEntry("SK_LIGHTGBM", "LightGBM", "ml_data", "ml_data", ("lightgbm", "lgbm")),
    SkillEntry("SK_XGBOOST", "XGBoost", "ml_data", "ml_data", ("xgboost", "xgb")),
    SkillEntry("SK_PYTORCH", "PyTorch", "ml_data", "ml_data", ("pytorch", "torch")),
    SkillEntry("SK_TF", "TensorFlow", "ml_data", "ml_data", ("tensorflow", "keras")),
    SkillEntry("SK_NLP", "NLP", "ml_data", "ml_data", ("nlp", "natural language processing", "text classification", "information extraction")),
    SkillEntry("SK_MLFLOW", "MLflow", "mlops", "ml_data", ("mlflow", "ml flow")),
    SkillEntry("SK_DVC", "DVC", "mlops", "ml_data", ("dvc", "data version control")),
    SkillEntry("SK_ML", "Machine Learning", "ml_data", "ml_data", ("machine learning", "ml pipelines", "supervised learning")),
    SkillEntry("SK_DL", "Deep Learning", "ml_data", "ml_data", ("deep learning", "neural networks")),
    SkillEntry("SK_STATS", "Statistics", "ml_data", "ml_data", ("statistics", "statistical analysis", "a/b testing", "hypothesis testing")),
    SkillEntry("SK_POWERBI", "Power BI", "analytics", "data", ("power bi", "powerbi")),
    SkillEntry("SK_TABLEAU", "Tableau", "analytics", "data", ("tableau",)),
    SkillEntry("SK_EXCEL", "Excel", "analytics", "business", ("excel", "microsoft excel", "vlookup", "pivot tables")),

    # Cloud, DevOps & Testing
    SkillEntry("SK_DOCKER", "Docker", "devops", "cloud_devops", ("docker", "containers", "containerization", "dockerfile")),
    SkillEntry("SK_K8S", "Kubernetes", "devops", "cloud_devops", ("kubernetes", "k8s", "helm")),
    SkillEntry("SK_AWS", "AWS", "cloud", "cloud_devops", ("aws", "amazon web services", "ec2", "s3", "lambda")),
    SkillEntry("SK_GCP", "GCP", "cloud", "cloud_devops", ("gcp", "google cloud", "google cloud platform")),
    SkillEntry("SK_AZURE", "Azure", "cloud", "cloud_devops", ("azure", "microsoft azure")),
    SkillEntry("SK_TERRAFORM", "Terraform", "devops", "cloud_devops", ("terraform", "iac", "infrastructure as code")),
    SkillEntry("SK_GIT", "Git", "tooling", "software", ("git", "github", "gitlab")),
    SkillEntry("SK_CICD", "CI/CD", "devops", "cloud_devops", ("ci/cd", "ci cd", "github actions", "jenkins", "gitlab ci")),
    SkillEntry("SK_LINUX", "Linux", "devops", "software", ("linux", "ubuntu", "unix")),
    SkillEntry("SK_PYTEST", "pytest", "testing", "software", ("pytest", "unit testing", "integration testing", "automated testing")),
    SkillEntry("SK_SECURITY", "Application Security", "security", "security", ("application security", "owasp", "sast", "dast", "threat modeling")),

    # Product / Business / Soft-adjacent domain skills
    SkillEntry("SK_AGILE", "Agile / Scrum", "methodology", "product", ("agile", "scrum", "kanban", "jira")),
    SkillEntry("SK_PM", "Product Management", "product", "product", ("product management", "roadmap", "prd", "stakeholder management")),
    SkillEntry("SK_FINANCE", "Financial Analysis", "finance", "finance", ("financial analysis", "financial modeling", "accounting", "gaap")),
    SkillEntry("SK_MARKETING", "Digital Marketing", "marketing", "marketing", ("digital marketing", "seo", "sem", "google analytics", "campaign management")),
    SkillEntry("SK_SALES", "B2B Sales / CRM", "sales", "sales", ("salesforce", "crm", "b2b sales", "account management")),
)


@dataclass(frozen=True)
class SkillMatchSpan:
    skill_id: str
    canonical_name: str
    category: str
    domain: str
    matched_phrase: str
    start: int
    end: int


class SkillTaxonomy:
    def __init__(self, entries: tuple[SkillEntry, ...] = SKILL_TAXONOMY) -> None:
        self.version = settings.taxonomy_version
        self.entries = entries
        self.by_id = {e.skill_id: e for e in entries}
        self._compiled: list[tuple[SkillEntry, str, re.Pattern[str]]] = []

        for entry in entries:
            for synonym in entry.synonyms:
                escaped = re.escape(synonym)
                # Use non-word boundaries so C++, C#, Node.js, CI/CD match cleanly
                pattern = re.compile(rf"(?<![A-Za-z0-9_]){escaped}(?![A-Za-z0-9_])", re.IGNORECASE)
                self._compiled.append((entry, synonym, pattern))

    def extract_skills_with_spans(self, text: str) -> list[SkillMatchSpan]:
        matches: list[SkillMatchSpan] = []
        seen_positions: set[tuple[str, int, int]] = set()
        for entry, _syn, pattern in self._compiled:
            for m in pattern.finditer(text):
                key = (entry.skill_id, m.start(), m.end())
                if key in seen_positions:
                    continue
                seen_positions.add(key)
                matches.append(
                    SkillMatchSpan(
                        skill_id=entry.skill_id,
                        canonical_name=entry.canonical_name,
                        category=entry.category,
                        domain=entry.domain,
                        matched_phrase=m.group(0),
                        start=m.start(),
                        end=m.end(),
                    )
                )
        matches.sort(key=lambda x: (x.start, -(x.end - x.start)))
        return matches

    def canonical_skill_names(self, text: str) -> list[str]:
        seen: dict[str, str] = {}
        for m in self.extract_skills_with_spans(text):
            if m.skill_id not in seen:
                seen[m.skill_id] = m.canonical_name
        return list(seen.values())


default_taxonomy = SkillTaxonomy()
