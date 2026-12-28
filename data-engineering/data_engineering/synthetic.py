"""Seeded, chunked synthetic opportunities that cannot masquerade as production."""
import random
from datetime import datetime, timedelta, timezone
from uuid import uuid5, NAMESPACE_URL
from .models import Opportunity

DISTRIBUTION = {"job": 35_000, "internship": 20_000, "hackathon": 10_000, "competition": 8_000,
                "event": 8_000, "workshop": 7_000, "certification": 12_000}
TITLES = ["Data Engineer", "Cloud Platform Intern", "Open Source Hackathon", "AI Engineering Challenge",
          "Cloud Native Summit", "Kubernetes Workshop", "Cloud Security Certificate"]
SKILLS = ["Python", "SQL", "Apache Spark", "Kubernetes", "Amazon Web Services", "Airflow", "dbt"]
LOCATIONS = ["Bengaluru, India", "Hyderabad, India", "Remote", "Mumbai, India", "Pune, India"]


def generate(count=100_000, *, seed=42, chunk_size=1000,
             as_of=datetime(2026, 12, 24, tzinfo=timezone.utc)):
    """Yield seeded batches. Pass a fixed ``as_of`` to keep date fields reproducible."""
    rng = random.Random(seed)
    categories = [category for category, amount in DISTRIBUTION.items() for _ in range(amount)]
    if count != 100_000:
        categories = [list(DISTRIBUTION)[i % len(DISTRIBUTION)] for i in range(count)]
    rng.shuffle(categories)
    now = as_of.astimezone(timezone.utc)
    for start in range(0, len(categories), chunk_size):
        batch = []
        for index, category in enumerate(categories[start:start + chunk_size], start=start):
            title = TITLES[list(DISTRIBUTION).index(category)]
            oid = str(uuid5(NAMESPACE_URL, f"synthetic:{seed}:{index}"))
            quality_slot = index % 100 if count >= 100 else index % max(count, 1)
            if count >= 100:
                quality_case = ("complete" if quality_slot < 70 else "missing_optional" if quality_slot < 85
                                else "duplicate_characteristics" if quality_slot < 95 else "intentionally_invalid")
            else:
                quality_case = "complete"
            organization = f"Example Organization {index % 2500:04d}"
            location = rng.choice(LOCATIONS)
            description = f"Synthetic {category} opportunity scenario {index} for pipeline testing. Skills: Python, SQL and cloud data systems."
            if quality_case == "duplicate_characteristics":
                organization, title, location = "Synthetic Duplicate Fixture", "Shared Duplicate Candidate", "Remote"
                description = "Synthetic duplicate fixture with identical content characteristics."
            if quality_case == "missing_optional":
                location = None
            batch.append(Opportunity(opportunityId=oid, sourceOpportunityId=f"syn-{index}", sourceId="synthetic_generator",
                sourceName="synthetic_generator", sourceCategory=category, title=title,
                organization=organization,
                description=description,
                category=category, location=location, country="India", workMode=rng.choice(["remote", "hybrid", "onsite"]),
                employmentType="internship" if category == "internship" else (rng.choice(["full-time", "part-time"]) if category == "job" else None),
                requiredSkills=rng.sample(SKILLS, k=3), applicationUrl=f"https://jobs.synthetic.invalid/{index}",
                canonicalUrl=f"https://jobs.synthetic.invalid/{index}", isSynthetic=True, dataEnvironment="test",
                linkRiskStatus="unverified", postedAt=now-timedelta(days=rng.randrange(180)),
                applicationDeadline=now+timedelta(days=rng.randrange(1, 90)) if quality_case != "missing_optional" else None,
                sourceMetadata={"syntheticQualityCase": quality_case}))
            if quality_case == "intentionally_invalid":
                batch[-1].title = ""
        yield batch
