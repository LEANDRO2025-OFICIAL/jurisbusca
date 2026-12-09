# JurisBusca

Pesquisa de jurisprudência para advocacia e procuradorias, da LS AGI Brasil. Aplicação web em Python (FastAPI e SQLite com índice de texto completo).

- Site de apresentação: https://leandro2025-oficial.github.io/jurisbusca/ (código em [`docs/index.html`](./docs/index.html))
- Página do produto no site da LS AGI Brasil: https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/jurisbusca.html
- Contato: lslicitacoes22@gmail.com

![Tela de pesquisa do JurisBusca com a base de demonstração fictícia](./docs/site/busca.webp)

Captura da interface com a base de demonstração fictícia. Número, relator e ementa não correspondem a julgados reais.

## Estado

Em desenvolvimento. Não há instância pública nem contas de usuário: hoje o JurisBusca roda na máquina de quem instala.

A base que acompanha o repositório (`python scraper.py`) tem **24 acórdãos fictícios**, marcados como tais na interface. Número, relator e ementa não correspondem a julgados reais. A carga de julgados oficiais ainda não está pronta.

## O que funciona

- Pesquisa de texto completo nas ementas, com o termo em destaque e filtros por tribunal e área.
- Acórdão aberto em painel lateral, separado em ementa, relatório, voto e dispositivo.
- Leitura de acórdão em PDF: tribunal, número, relator, data e seções.
- Oito roteiros de análise que montam o pedido para o assistente de IA que o usuário preferir. O JurisBusca não chama nenhum serviço de IA: ele entrega o texto do pedido para o usuário copiar. Os roteiros sobre precedentes mandam a IA não inventar número de processo, súmula ou tema e marcar "a conferir" o que não puder provar.
- Histórico e acórdãos salvos no navegador, exportação em CSV e JSON.
- Consulta à API pública DataJud, do CNJ, com a chave do próprio usuário (`DATAJUD_APIKEY`).

## Em teste

- Pesquisa por significado (`busca_vetorial.py`, `rag.py`): o modo aparece na interface e baixa um modelo de linguagem na primeira execução. Sem acesso à rede, a indexação falha e a pesquisa por palavras segue funcionando.
- Coletores de páginas públicas de tribunais e do Diário Oficial (`scrapers.py`): existem no código e na API, fora da interface, e podem falhar quando o portal muda ou bloqueia o acesso.

## Como rodar

Python 3.12 (a versão usada no contêiner).

```bash
pip install -r requirements.txt
python db.py        # cria o banco SQLite com FTS5
python scraper.py   # carrega a base de demonstração fictícia
python api.py       # http://localhost:8000
```

A instalação é pesada, porque inclui as bibliotecas da pesquisa por significado. Ou com Docker: `docker-compose up --build`.

Exemplo de consulta à API local, com a base de demonstração fictícia (resposta real, com campos omitidos e a ementa encurtada):

```bash
curl "http://localhost:8000/api/search?q=dano+moral&limit=1"
```

```json
{
  "query": "dano moral",
  "total": 1,
  "results": [
    {
      "id": 1,
      "tribunal": "STJ",
      "numero": "Exemplo 01",
      "data_julgamento": "2024-03-15",
      "relator": "Relator fictício",
      "area": "Civil",
      "snippet": "DIREITO CIVIL. RESPONSABILIDADE CIVIL. <mark>DANO</mark> <mark>MORAL</mark>. [...]"
    }
  ]
}
```

## Testes

```bash
pip install -r requirements-dev.txt
pytest
```

## Segurança

Limite de requisições por IP, limite de tamanho de texto e de arquivo, política de segurança de conteúdo, escape de todo texto exibido, mensagens de erro genéricas e contêiner sem root. Nenhum texto colado ou PDF enviado é repassado a serviço externo de IA. A consulta ao DataJud envia ao CNJ o termo pesquisado. Veja `seguranca.py`.

## Estrutura

| Arquivo | Função |
|---|---|
| `api.py` | API FastAPI e entrega da interface |
| `db.py` | Banco SQLite com índice FTS5 |
| `scraper.py` | Base de demonstração fictícia |
| `dados.py` | Listas de tribunais, áreas e temas |
| `parser_acordao.py` | Leitura de acórdão em PDF |
| `prompts.py`, `ia.py` | Roteiros de análise |
| `datajud.py` | Integração com o DataJud |
| `busca_vetorial.py`, `rag.py` | Pesquisa por significado (em teste) |
| `scrapers.py` | Coletores de páginas públicas (em teste) |
| `seguranca.py` | Middleware de segurança |
| `static/` | Interface web |
| `docs/` | Site de apresentação |

## Outros produtos da LS AGI Brasil

- [LS AGI Brasil](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/): site institucional.
- [licitacao-14133](https://leandro2025-oficial.github.io/licitacao-14133/): CLI de código aberto para documentos da Lei nº 14.133/2021.
- [CicloGov](https://leandro2025-oficial.github.io/fiscalize/): suíte para o órgão público.
- [LS Licitante](https://leandro2025-oficial.github.io/ls-busca/): produto comercial para empresas que vendem ao governo, com acesso por convite.

Contato: lslicitacoes22@gmail.com
