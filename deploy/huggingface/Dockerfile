# Hugging Face Space (CPU basic grátis: 2 vCPU, 16 GB RAM). Render Free (512 MB) não aguenta torch + modelo.
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends git gcc libmupdf-dev && rm -rf /var/lib/apt/lists/*
RUN useradd -m -u 1000 app
USER app
ENV HOME=/home/app PATH=/home/app/.local/bin:$PATH PORT=7860 TRUST_PROXY=1
WORKDIR /home/app
ARG REF=master
RUN git clone --depth 1 --branch ${REF} https://github.com/leandro2025-oficial/jurisbusca.git src
WORKDIR /home/app/src
RUN pip install --no-cache-dir --user torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install --no-cache-dir --user -r requirements.txt && \
    python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2')"
EXPOSE 7860
CMD ["python", "api.py"]
