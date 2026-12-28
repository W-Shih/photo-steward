FROM python:3.14-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY app.py ./
COPY web/ ./web/

USER 10001:10001
EXPOSE 8000
CMD ["sh", "-c", "exec python app.py --host 0.0.0.0 --port \"${PORT:-8000}\""]
