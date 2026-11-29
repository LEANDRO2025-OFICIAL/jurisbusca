"""Testes das defesas de seguranca."""
import seguranca


def test_security_headers(client):
    r = client.get("/api/stats")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert "frame-ancestors 'none'" in r.headers["content-security-policy"]
    assert "max-age" in r.headers["strict-transport-security"]


def test_xff_usa_entrada_do_proxy_nao_forjada():
    class R:
        headers = {"x-forwarded-for": "6.6.6.6, 1.2.3.4"}
        client = None
    assert seguranca.ip_cliente(R()) == "1.2.3.4"


def test_rate_limit_429(client):
    seguranca._hits.clear()
    codes = [client.get("/api/ia/analisar-acordao", params={"texto": "x"},
                        headers={"x-forwarded-for": "9.9.9.9"}).status_code
             for _ in range(seguranca.RATE_PESADO + 3)]
    assert codes[-1] == 429 and codes[0] == 200
    seguranca._hits.clear()


def test_rate_limit_nao_burlavel_por_xff_forjado(client):
    seguranca._hits.clear()
    codes = [client.get("/api/ia/pesquisar-teses", params={"tema": "x"},
                        headers={"x-forwarded-for": f"{i}.0.0.1, 8.8.8.8"}).status_code
             for i in range(seguranca.RATE_PESADO + 3)]
    assert 429 in codes
    seguranca._hits.clear()


def test_entrada_grande_413(client):
    seguranca._hits.clear()
    r = client.get("/api/ia/analisar-acordao", params={"texto": "a" * (seguranca.MAX_TEXTO + 1)})
    assert r.status_code == 413


def test_datajud_tribunal_invalido_400(client):
    seguranca._hits.clear()
    r = client.get("/api/datajud/buscar", params={"tribunal": "../../x", "q": "a"})
    assert r.status_code == 400


def test_datajud_fail_closed():
    import datajud
    assert datajud.buscar_datajud("evil/../host", "q") == []


def test_prompt_format_rejeita_tipos(client):
    seguranca._hits.clear()
    r = client.post("/api/prompt/x/format", json={"a": {"b": 1}})
    assert r.status_code == 400


def test_upload_nao_pdf_e_erro_generico(client):
    seguranca._hits.clear()
    r = client.post("/api/parser/upload", files={"file": ("a.pdf", b"nao e pdf", "application/pdf")})
    assert r.status_code == 400
    assert "Traceback" not in r.text


def test_frontend_escapa_dados():
    html = open("static/index.html", encoding="utf-8").read()
    assert "function esc(" in html and "safeUrl(data.url_origem)" in html
    assert "'\"' + q + '\"" not in html
