import re

from django import template

register = template.Library()

# "^2" e "^3" viram expoente; "^23" ou "^2,5" ficam como estão
_EXPOENTE = re.compile(r"\^([23])(?!\d|[.,]\d)")
_SOBRESCRITO = {"2": "²", "3": "³"}


@register.filter
def notacao(texto):
    """Escreve produto e expoentes como num caderno (V = R · I, I²).

    Não marca o resultado como seguro: o Django continua escapando o texto.
    Não use em diagramas de várias linhas, que dependem dos caracteres originais.
    """
    texto = str(texto).replace(" * ", " · ")
    return _EXPOENTE.sub(lambda achado: _SOBRESCRITO[achado[1]], texto)
