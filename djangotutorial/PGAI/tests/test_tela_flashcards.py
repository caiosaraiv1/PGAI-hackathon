import os
from unittest import mock

from django.test import SimpleTestCase

from PGAI.services import llm
from PGAI.services.schemas import Flashcards

NOTA = "Gerado pelo Gemini. Confira antes de usar."


@mock.patch.dict(os.environ, {"LLM_MOCK": "1"})
@mock.patch.object(llm, "MOCK_DELAY_SECONDS", 0)
@mock.patch.object(llm, "_client", side_effect=AssertionError("o modo mock não pode usar a API"))
class TelaFlashcardsTests(SimpleTestCase):
    def _post(self, quantity):
        return self.client.post("/flashcards/", {"user_prompt": "Lei de Ohm", "quantity": quantity})

    def test_card_tem_as_duas_faces_e_a_de_tras_fica_oculta(self, _client):
        response = self._post("3")
        for texto in ("Frente", "Verso", "Ver o verso", "Ver a frente", NOTA):
            self.assertContains(response, texto)
        self.assertContains(response, 'data-face="back" aria-hidden="true"', count=3)

    def test_navegacao_comeca_no_primeiro_card(self, _client):
        response = self._post("3")
        self.assertContains(response, 'aria-label="Card anterior" disabled')
        self.assertContains(response, 'data-restantes="2"')

    def test_card_unico_mantem_a_nota_e_nao_tem_folhas_restantes(self, _client):
        response = self._post("1")
        self.assertContains(response, NOTA)
        self.assertContains(response, 'data-restantes="0"')
        self.assertNotContains(response, "data-previous")

    def test_texto_do_modelo_usa_notacao_e_continua_escapado(self, _client):
        cards = Flashcards.model_validate({"cards": [{"frente": "<b> I^2", "verso": "R * I"}]}).cards
        with mock.patch.object(llm, "generate_flashcards", return_value=cards):
            response = self._post("1")
        self.assertContains(response, "&lt;b&gt; I²")
        self.assertContains(response, "R · I")
