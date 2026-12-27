import os
from unittest import mock

from django.test import SimpleTestCase

from PGAI.services import llm
from PGAI.services.schemas import Resumo

DIAGRAMA = "   +----[ R ]----+\n   |             |\n  (V * 2^2)      |"


def resumo(**campos):
    secao = {"titulo": "Seção", "paragrafos": ["texto"], "itens": [], "bloco": "", **campos}
    return Resumo.model_validate({"titulo": 'Potência P = R * I^2 "x"', "secoes": [secao]})


class ResumoResultadoTests(SimpleTestCase):
    def post(self, result):
        with mock.patch.object(llm, "explain_concept", return_value=result):
            return self.client.post("/", {"user_prompt": "potência"})

    def test_single_line_block_is_formula_with_notation(self):
        response = self.post(resumo(bloco="  P = R * I^2  "))
        self.assertContains(response, "bloco--formula")
        self.assertContains(response, "<pre>P = R · I²</pre>")
        self.assertNotContains(response, "bloco--diagrama")

    def test_multiline_block_keeps_characters_and_leading_spaces(self):
        response = self.post(resumo(bloco=DIAGRAMA))
        self.assertContains(response, "bloco--diagrama")
        self.assertContains(response, f"<pre>{DIAGRAMA}</pre>")
        self.assertNotContains(response, "bloco--formula")

    def test_text_uses_notation_and_stays_escaped(self):
        response = self.post(resumo(paragrafos=["<b>a * b</b>"], itens=["x^2"]))
        self.assertContains(response, "&lt;b&gt;a · b&lt;/b&gt;")
        self.assertContains(response, "<li>x²</li>", html=True)
        self.assertContains(response, "<h1>Potência P = R · I² &quot;x&quot;</h1>", html=True)

    def test_index_links_to_sections(self):
        response = self.post(resumo())
        self.assertContains(response, 'href="#secao-1" aria-current="true"')
        self.assertContains(response, 'id="secao-1"')
        self.assertContains(response, 'aria-current="page"', count=1)

    def test_continue_forms_post_the_title(self):
        response = self.post(resumo())
        for url in ("/flashcards/", "/exercicios/"):
            self.assertContains(response, f'<form method="POST" action="{url}"')
        self.assertContains(
            response,
            '<input type="hidden" name="user_prompt" value="Potência P = R * I^2 &quot;x&quot;">',
            count=2,
        )

    @mock.patch.dict(os.environ, {"LLM_MOCK": "1"})
    @mock.patch.object(llm, "MOCK_DELAY_SECONDS", 0)
    def test_start_has_no_sheet_extras(self):
        response = self.client.get("/")
        self.assertNotContains(response, "Continue com este tema")
        self.assertNotContains(response, "Nesta folha")
