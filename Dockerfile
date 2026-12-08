# Dockerfile para JurisBusca
FROM python:3.12-slim

# Define diretório de trabalho
WORKDIR /app

# Instala dependências do sistema (necessárias para algumas bibliotecas Python)
RUN apt-get update && apt-get install -y \
    gcc \
    libmupdf-dev \
    && rm -rf /var/lib/apt/lists/*

# Copia requirements e instala dependências Python
COPY requirements.txt .
# torch só para CPU, antes do requirements: senão o sentence-transformers puxa o torch
# com CUDA (vários GB de bibliotecas NVIDIA), e a imagem estoura tempo/espaço no build.
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install --no-cache-dir -r requirements.txt

ENV HF_HOME=/app/.cache/huggingface
# Baixa o modelo de embeddings (para evitar download na execução)
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2')"

# Copia todo o código da aplicação e roda sem root
COPY . .
RUN useradd --create-home --uid 10001 app && chown -R app:app /app
USER app

# Expõe a porta 8000
EXPOSE 8000

# Comando para iniciar a aplicação
CMD ["python", "api.py"]