# JurisBusca

Pesquisa de jurisprudência para advocacia e procuradorias, da LS AGI Brasil.

Site de apresentação: [leandro2025-oficial.github.io/jurisbusca](https://leandro2025-oficial.github.io/jurisbusca/) (fonte em [`docs/index.html`](./docs/index.html)). Página do produto: [LS AGI Brasil · JurisBusca](https://leandro2025-oficial.github.io/leandrosantoslicitacoes/ls-agi/produtos/jurisbusca.html).

**EN:** case-law search for lawyers and public attorneys, with highlighted terms, rulings split into summary, report, vote and holding, and analysis scripts that forbid the AI from inventing citations. Open source (MIT).

- Pesquisa de texto completo nas ementas, com o termo em destaque e filtros por tribunal e área.
- Acórdão aberto em painel lateral, separado em ementa, relatório, voto e dispositivo.
- Leitura de acórdão em PDF: tribunal, número, relator, data e seções.
- Oito roteiros de análise que montam o pedido para o assistente de IA que o usuário preferir. Os roteiros sobre precedentes mandam a IA não inventar número de processo, súmula ou tema e marcar "a conferir" o que não puder provar.
- Histórico e acórdãos salvos no navegador, exportação em CSV e JSON.
- Consulta à API pública DataJud, do CNJ, com a chave do próprio usuário (`DATAJUD_APIKEY`).

## Estado

Em desenvolvimento. A base que acompanha o repositório (`python scraper.py`) tem **24 acórdãos fictícios**, marcados como tais na interface. Número, relator e ementa não correspondem a julgados reais. A carga de julgados oficiais e a pesquisa semântica estão em andamento.

## Como rodar

```bash
pip install -r requirements.txt
python db.py        # cria o banco SQLite com FTS5
python scraper.py   # carrega a base de demonstração
python api.py       # http://localhost:8000
```

Ou com Docker: `docker-compose up --build`.

## Testes

```bash
pip install -r requirements-dev.txt
pytest
```

## Segurança

Limite de requisições por IP, limite de tamanho de texto e de arquivo, política de segurança de conteúdo, escape de todo texto exibido, mensagens de erro genéricas e contêiner sem root. Nenhum texto colado ou PDF enviado é repassado a serviço externo de IA. Veja `seguranca.py`.

## Estrutura

| Arquivo | Função |
|---|---|
| `api.py` | API FastAPI e entrega da interface |
| `db.py` | Banco SQLite com índice FTS5 |
| `scraper.py` | Base de demonstração |
| `parser_acordao.py` | Leitura de acórdão em PDF |
| `prompts.py`, `ia.py` | Roteiros de análise |
| `datajud.py` | Integração com o DataJud |
| `busca_vetorial.py`, `rag.py` | Pesquisa semântica (em andamento) |
| `seguranca.py` | Middleware de segurança |
| `static/` | Interface web |
| `docs/` | Site de apresentação |

Contato: lslicitacoes22@gmail.com


## Licença / License

MIT. Veja [LICENSE](./LICENSE).
