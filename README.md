# JurisBusca: open-source search for Brazilian case law and audit-court decisions

[![CI](https://github.com/LEANDRO2025-OFICIAL/jurisbusca/actions/workflows/ci.yml/badge.svg)](https://github.com/LEANDRO2025-OFICIAL/jurisbusca/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Python 3.12](https://img.shields.io/badge/python-3.12-blue.svg)](https://www.python.org/)

> **EN** — Prototype that puts Brazilian case law, audit-court decisions and legal norms in one search box: full-text search (SQLite FTS5), semantic search (ChromaDB + sentence-transformers), retrieval-augmented answers, a PDF parser for rulings and integration with the public **CNJ DataJud** API (67 courts). Built for public procurement teams, lawyers and small municipalities that cannot pay for commercial legal databases.

> **PT-BR** — Protótipo que reúne jurisprudência, decisões de Tribunais de Contas e normas numa única busca: full-text (SQLite FTS5), busca semântica (ChromaDB + sentence-transformers), respostas com RAG, parser de PDF de acórdãos e integração com a API pública **DataJud do CNJ** (67 tribunais). Feito para equipes de licitação, advogados e municípios pequenos que não pagam bases jurídicas comerciais.

## Why this matters / Por que importa

Brazilian legal research is split across dozens of court portals, each with its own search, captchas and formats. Small public bodies decide procurement appeals and impugnations without fast access to precedent, which leads to inconsistent decisions and audit findings. JurisBusca aggregates open sources behind one API.

## Status

Prototype (MVP). The bundled seed data is **fictitious** and exists only to demo search. Many court portals block scraping (login, CAPTCHA, anti-bot): those scrapers return 0 results by design. DataJud returns case metadata (class, subject, court, dates), not full ruling text.

O seed é **fictício**, só para demonstração. Portais com CAPTCHA ou login devolvem 0 resultados, como esperado. O DataJud devolve metadados do processo, não o inteiro teor.

## Quick start / Início rápido

```bash
git clone https://github.com/LEANDRO2025-OFICIAL/jurisbusca.git
cd jurisbusca
pip install -r requirements.txt
cp .env.example .env   # set DATAJUD_APIKEY (see below)
python db.py && python scraper.py
python api.py          # http://localhost:8000
```

Docker: `docker-compose up --build`.

### DataJud key / Chave do DataJud

The CNJ publishes a free public key at <https://datajud-wiki.cnj.jus.br/api-publica/acesso>. Set it as `DATAJUD_APIKEY="APIKey <key>"`. Without it, DataJud search returns an empty list instead of failing.

A chave pública gratuita está no wiki do CNJ (link acima). Sem ela, a busca no DataJud devolve lista vazia.

## Main endpoints / Endpoints principais

| Endpoint | Description |
|---|---|
| `GET /api/search` | Full-text search |
| `GET /api/search-semantico` | Semantic (vector) search |
| `GET /api/rag` | Natural-language answer grounded on retrieved rulings |
| `POST /api/parser/upload` | Upload and parse a ruling PDF |
| `GET /api/scraper/buscar-todos` | Search several courts at once |
| `GET /api/prompts` | Legal analysis prompts |
| `GET /api/stats` | Database statistics |

## Architecture / Arquitetura

```
static/index.html  ->  api.py (FastAPI)
                         |-- db.py              SQLite + FTS5
                         |-- busca_vetorial.py  ChromaDB embeddings
                         |-- rag.py / prompts.py / ia.py
                         |-- datajud.py         CNJ DataJud public API
                         |-- scrapers.py        court portals
                         '-- parser_acordao.py  PyMuPDF
```

## Tests / Testes

```bash
pip install -r requirements-dev.txt
python -m pytest -q
```

## Contributing / Contribuindo

Issues and pull requests are welcome, especially new court connectors and better ranking. / Issues e PRs são bem-vindos, principalmente novos conectores de tribunais.

## License

MIT, see [LICENSE](./LICENSE). Maintained by [LS AGI Brasil](https://github.com/LEANDRO2025-OFICIAL).
