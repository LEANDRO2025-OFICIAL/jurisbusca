"""Middleware de seguranca: headers, rate limit, limite de corpo, erros genericos."""

import os
import time
import threading
from collections import defaultdict, deque

from fastapi.responses import JSONResponse

MAX_BODY = int(os.environ.get("MAX_BODY_BYTES", 12 * 1024 * 1024))  # PDFs
MAX_TEXTO = 20000  # caracteres aceitos em parametros de texto livre (IA/busca)
RATE_GERAL = int(os.environ.get("RATE_GERAL", 120))  # req/min por IP
RATE_PESADO = int(os.environ.get("RATE_PESADO", 20))  # req/min por IP
JANELA = 60.0
PESADOS = (
    "/api/ia/", "/api/rag", "/api/search-semantico", "/api/scraper/",
    "/api/datajud/buscar", "/api/parser/", "/api/prompt/",
)

HEADERS = {
    "Content-Security-Policy": (
        "default-src 'self'; script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
        "connect-src 'self'; object-src 'none'; base-uri 'none'; "
        "frame-ancestors 'none'; form-action 'self'"
    ),
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "geolocation=(), camera=(), microphone=()",
}

_lock = threading.Lock()
_hits = defaultdict(deque)


def ip_cliente(request) -> str:
    """IP do cliente. Atras de proxy confiavel (Railway) usa a ENTRADA MAIS A DIREITA
    do X-Forwarded-For (a adicionada pelo proxy); as da esquerda sao forjaveis."""
    if os.environ.get("TRUST_PROXY", "1") == "1":
        xff = request.headers.get("x-forwarded-for", "")
        partes = [p.strip() for p in xff.split(",") if p.strip()]
        if partes:
            return partes[-1][:64]
    return request.client.host if request.client else "?"


def excedeu(chave: str, limite: int, agora: float = None) -> bool:
    agora = agora or time.monotonic()
    with _lock:
        dq = _hits[chave]
        while dq and agora - dq[0] > JANELA:
            dq.popleft()
        if len(dq) >= limite:
            return True
        dq.append(agora)
        if len(_hits) > 50000:  # evita crescimento ilimitado
            for k in [k for k, v in _hits.items() if not v][:10000]:
                _hits.pop(k, None)
        return False


def instalar(app):
    @app.middleware("http")
    async def seguro(request, call_next):
        path = request.url.path
        if path.startswith("/api/"):
            ip = ip_cliente(request)
            if excedeu(ip + "|g", RATE_GERAL) or (
                path.startswith(PESADOS) and excedeu(ip + "|p", RATE_PESADO)
            ):
                resp = JSONResponse({"error": "Muitas requisicoes"}, status_code=429)
                resp.headers["Retry-After"] = "60"
                return _com_headers(resp)
            cl = request.headers.get("content-length")
            if cl and (not cl.isdigit() or int(cl) > MAX_BODY):
                return _com_headers(JSONResponse({"error": "Entrada grande demais"}, status_code=413))
            if request.method in ("POST", "PUT", "PATCH") and not cl:
                return _com_headers(JSONResponse({"error": "Content-Length obrigatorio"}, status_code=411))
            for v in request.query_params.values():
                if len(v) > MAX_TEXTO:
                    return _com_headers(JSONResponse({"error": "Entrada grande demais"}, status_code=413))
        try:
            resp = await call_next(request)
        except Exception:
            resp = JSONResponse({"error": "Erro interno"}, status_code=500)
        return _com_headers(resp)


def _com_headers(resp):
    for k, v in HEADERS.items():
        resp.headers[k] = v
    return resp
