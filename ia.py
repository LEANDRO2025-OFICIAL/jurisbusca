"""Roteiros de análise: monta o pedido de cada roteiro a partir do texto do usuário."""

from prompts import get_prompt, list_prompts


def analisar_acordao(acordao_texto: str) -> str:
    """Monta o pedido de análise de acórdão."""
    return get_prompt("analise_acordao", acordao=acordao_texto)


def conferir_citacoes(citacoes: str) -> str:
    """Gera prompt para conferencia de citacoes de jurisprudencia."""
    return get_prompt("conferencia_citacoes", citacoes=citacoes)


def extrair_argumentos(decisao_texto: str) -> str:
    """Gera prompt para extracao de argumentos e fundamentos."""
    return get_prompt("extrator_argumentos", decisao=decisao_texto)


def auditar_acordao(acordao_texto: str) -> str:
    """Gera prompt para auditoria de acordao."""
    return get_prompt("auditoria_acordao", acordao=acordao_texto)


def buscar_jurisprudencia(tema: str) -> str:
    """Gera prompt para busca de jurisprudencia por tema."""
    return get_prompt("busca_jurisprudencia", tema=tema)


def pesquisar_teses(tema: str) -> str:
    """Gera prompt para pesquisa de teses repetitivas."""
    return get_prompt("pesquisa_teses", tema=tema)


def leitura_profunda(documento: str) -> str:
    """Gera prompt para leitura profunda de documento juridico."""
    return get_prompt("leitura_profunda", documento=documento)


def contraditorio_simulado(tese: str) -> str:
    """Gera prompt para simulacao de contraditorio."""
    return get_prompt("contraditorio_simulado", tese=tese)
