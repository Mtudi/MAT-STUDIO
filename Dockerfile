FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    MEMO_ENV=production \
    MEMO_DB_PATH=/data/memo.db

WORKDIR /app
COPY projects/memo-ai/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY projects/memo-ai/ ./
RUN apt-get update && apt-get install -y --no-install-recommends gosu \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /data \
    && useradd --create-home --uid 10001 memo \
    && chown -R memo:memo /app
COPY projects/memo-ai/entrypoint.sh /entrypoint.sh
RUN chmod 755 /entrypoint.sh

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:' + __import__('os').environ.get('PORT','8000') + '/api/health', timeout=3)"
USER root
ENTRYPOINT ["/entrypoint.sh"]
