"""Roteiros de análise jurídica do JurisBusca.

Cada roteiro monta um pedido para o assistente de IA que o usuário preferir.
Texto próprio do JurisBusca. Todos os roteiros pedem que a IA não invente
número de processo, súmula ou tema e que marque como "a conferir" tudo o que
não puder ser verificado na fonte oficial.
"""

_REGRA_FONTES = (
    "Regras: não invente número de processo, súmula, tema ou data. "
    "Se não tiver certeza de um precedente, escreva \"a conferir\" ao lado. "
    "Indique onde o usuário pode conferir cada precedente no site oficial do tribunal."
)

PROMPTS = {
    "busca_jurisprudencia": {
        "nome": "Pesquisa por tese",
        "descricao": "Orienta a busca de precedentes a favor e contra uma tese.",
        "prompt": """Preciso pesquisar jurisprudência sobre a tese abaixo.

Tese: {tema}

Organize a resposta assim:
1. Como a questão costuma ser enquadrada (ramo do direito, dispositivos legais centrais).
2. Termos de pesquisa recomendados para os sites do STF, do STJ e do tribunal local.
3. Precedentes que você conhece a favor da tese, com tribunal, número e ano.
4. Precedentes contrários ou que limitam a tese.
5. Se há tema repetitivo ou de repercussão geral sobre o assunto.

"""
        + _REGRA_FONTES,
    },
    "conferencia_citacoes": {
        "nome": "Conferência de citações",
        "descricao": "Verifica se os precedentes citados numa peça existem e dizem o que a peça afirma.",
        "prompt": """Vou colar as citações de jurisprudência de uma peça. Para cada uma, diga:
- se o número e o tribunal parecem consistentes (classe processual, formato do número);
- se a tese atribuída corresponde ao que você sabe do julgado;
- se o entendimento pode ter sido superado ou modificado depois.

Classifique cada citação como CONSISTENTE, SUSPEITA ou NÃO SEI, e explique em uma frase.
Não confirme nenhuma citação que você não reconheça com segurança.

Citações:
{citacoes}

"""
        + _REGRA_FONTES,
    },
    "analise_acordao": {
        "nome": "Análise de acórdão",
        "descricao": "Separa ementa, relatório, voto, dispositivo, área e tema.",
        "prompt": """Analise o acórdão abaixo e devolva, em tópicos curtos:
1. Ementa resumida em até três linhas.
2. Fatos relevantes do caso.
3. Questão jurídica decidida.
4. Fundamentos do voto vencedor (dispositivos legais e precedentes citados no próprio texto).
5. Dispositivo: o que foi decidido, em uma frase.
6. Área do direito e tema.
7. Se houve voto divergente, o argumento principal dele.

Use apenas o que está no texto. O que não estiver nele, marque como "não consta".

Acórdão:
{acordao}""",
    },
    "extrator_argumentos": {
        "nome": "Argumentos e fundamentos",
        "descricao": "Lista teses, fundamentos legais e precedentes de uma decisão.",
        "prompt": """Leia a decisão abaixo e monte uma tabela com três colunas:
argumento, fundamento citado na decisão (lei, artigo ou precedente) e trecho de apoio (cópia literal curta).

Depois, aponte em uma lista separada os argumentos que aparecem sem fundamento expresso.
Use apenas o que está no texto.

Decisão:
{decisao}""",
    },
    "auditoria_acordao": {
        "nome": "Auditoria de acórdão",
        "descricao": "Aponta lacunas de fundamentação e contradições internas.",
        "prompt": """Revise o acórdão abaixo como um revisor criterioso e aponte:
1. Contradições entre ementa, fundamentação e dispositivo.
2. Pedidos ou argumentos das partes que não foram enfrentados.
3. Fundamentos genéricos, que serviriam para qualquer caso.
4. Pontos que podem sustentar embargos de declaração.

Para cada ponto, cite o trecho do acórdão. Não aponte problema que o texto não mostre.

Acórdão:
{acordao}""",
    },
    "pesquisa_teses": {
        "nome": "Temas repetitivos",
        "descricao": "Procura temas repetitivos e de repercussão geral ligados ao assunto.",
        "prompt": """Liste os temas de recursos repetitivos (STJ) e de repercussão geral (STF) que você conhece
relacionados ao assunto abaixo. Para cada um: tribunal, número do tema, questão submetida,
tese firmada (se já houver) e situação.

Assunto: {tema}

"""
        + _REGRA_FONTES,
    },
    "leitura_profunda": {
        "nome": "Leitura aprofundada",
        "descricao": "Resumo estruturado de um documento longo, com pontos de atenção.",
        "prompt": """Faça uma leitura atenta do documento abaixo e entregue:
1. Resumo em até dez linhas.
2. Partes, datas, valores e prazos mencionados.
3. Obrigações e consequências do descumprimento.
4. Cláusulas ou trechos ambíguos que merecem atenção.
5. Perguntas que o advogado deveria fazer ao cliente antes de agir.

Use apenas o que está no texto.

Documento:
{documento}""",
    },
    "contraditorio_simulado": {
        "nome": "Contraditório simulado",
        "descricao": "Monta os melhores argumentos da parte contrária a uma tese.",
        "prompt": """Atue como advogado da parte contrária. Diante da tese abaixo:
1. Apresente os três argumentos mais fortes contra ela.
2. Para cada um, indique o fundamento legal e o tipo de prova que o sustentaria.
3. Sugira como a tese original poderia responder a cada argumento.

Tese: {tese}

"""
        + _REGRA_FONTES,
    },
}


def get_prompt(nome: str, **kwargs) -> str:
    """Retorna o roteiro formatado com os parâmetros fornecidos."""
    if nome not in PROMPTS:
        return None
    template = PROMPTS[nome]["prompt"]
    try:
        return template.format(**kwargs)
    except KeyError as e:
        return f"Parâmetro faltando: {e}"


def list_prompts() -> list:
    """Lista os roteiros disponíveis."""
    return [{"id": k, "nome": v["nome"], "descricao": v["descricao"]} for k, v in PROMPTS.items()]


def get_prompt_info(nome: str) -> dict:
    """Retorna as informações de um roteiro."""
    if nome not in PROMPTS:
        return None
    return {
        "id": nome,
        "nome": PROMPTS[nome]["nome"],
        "descricao": PROMPTS[nome]["descricao"],
    }
