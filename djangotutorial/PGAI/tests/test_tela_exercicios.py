from unittest.mock import patch

from django.test import SimpleTestCase

RESULT = {
    "pergunta": "Qual é a corrente, se I = V / R e R = 2^2?",
    "alternativas": [
        {"letra": letra, "texto": f"P = V * I ({letra})"} for letra in "ABCD"
    ],
    "correta": "B",
    "explicacao": "A potência é P = V * I.",
}


@patch("PGAI.services.llm.generate_exercise", return_value=RESULT)
class ExerciseSheetTests(SimpleTestCase):
    def post(self, prompt="Lei de Ohm"):
        return self.client.post("/exercicios/", {"user_prompt": prompt})

    def test_sheet_has_question_heading_and_stamp(self, _generate):
        response = self.post()
        self.assertContains(response, 'id="exercicio-pergunta">Qual é a corrente, se I = V / R e R = 2²?</h1>')
        self.assertContains(response, '<span class="carimbo__valor">Lei de Ohm</span>', html=True)
        self.assertContains(response, '<span class="carimbo__valor">Exercício</span>', html=True)

    def test_model_text_uses_notation(self, _generate):
        response = self.post()
        self.assertContains(response, "P = V · I (A)")
        self.assertContains(response, "A potência é P = V · I.")

    def test_explanation_starts_hidden_with_new_exercise_button(self, _generate):
        response = self.post()
        self.assertContains(response, '<div class="explicacao" data-feedback hidden>')
        self.assertContains(response, "Criar outro exercício")

    def test_original_topic_is_escaped_for_resubmission(self, _generate):
        response = self.post('a "b" <c>')
        self.assertContains(response, 'data-tema="a &quot;b&quot; &lt;c&gt;"')
