"""Explicit mappings for the named external datasets; inspect actual columns before importing."""
HUGGINGFACE_25K_MAPPING = {
    "sourceOpportunityId": "url",
    "organization": "company_name",
    "subCategory": "department",
    "location": "city",
    "country": "country_code",
    "workMode": "workplace_type",
    "employmentType": "employment_type",
    "postedAt": "posted_at",
    "applicationUrl": "url",
    "salary": {"minimum": "salary_min", "maximum": "salary_max",
               "currency": "salary_currency", "period": "salary_period"},
}
