FROM python:3.12-slim

WORKDIR /app

# Install backend dependencies before copying the rest of the repository so
# Docker can reuse this layer when application files change.
COPY Backend/requirements.txt Backend/requirements.txt
RUN pip install --no-cache-dir -r Backend/requirements.txt

# Keep both Backend/ and Data/ in the image. The application resolves its
# existing SQLite database from the repository-level Data directory.
COPY . .

WORKDIR /app/Backend

CMD ["sh", "-c", "uvicorn src.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
