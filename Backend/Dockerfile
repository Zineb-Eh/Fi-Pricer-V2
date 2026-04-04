FROM python:3.10

WORKDIR /app

COPY Backend/requirements.txt .

RUN pip install -r requirements.txt

COPY Backend/ .
COPY Data/ /app/Data/

CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "10000"]