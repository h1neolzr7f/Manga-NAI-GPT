# syntax=docker/dockerfile:1

FROM python:3.12-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    MNAI_PORT=8000 \
    NAI_BIND=0.0.0.0

COPY . /app

RUN useradd -m -u 10001 manga \
 && chown -R manga:manga /app

USER manga
EXPOSE 8000

HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/', timeout=2)"

CMD ["python3", "99_server.py"]
