FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
WORKDIR /app
COPY data_engineering/requirements.txt /app/data_engineering/requirements.txt
RUN pip install --no-cache-dir -r /app/data_engineering/requirements.txt \
    && useradd --create-home --uid 10001 appuser
COPY data_engineering /app/data_engineering
COPY README.md /app/README.md
USER appuser
ENTRYPOINT ["python", "-m", "data_engineering.scripts.run_pipeline"]
