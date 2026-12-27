from django.template import Context, Template
from django.test import SimpleTestCase

from PGAI.templatetags.notacao import notacao


class NotacaoTests(SimpleTestCase):
    def test_product_and_exponents(self):
        self.assertEqual(notacao("V = R * I"), "V = R · I")
        self.assertEqual(notacao("P = R * I^2 * t"), "P = R · I² · t")
        self.assertEqual(notacao("V = L^3."), "V = L³.")

    def test_keeps_other_text(self):
        for texto in ("2*3", "**negrito**", "x^4", "x^23", "x^2,5", "x^2.5", "a ^ 2"):
            with self.subTest(texto=texto):
                self.assertEqual(notacao(texto), texto)

    def test_output_is_still_escaped(self):
        template = Template("{% load notacao %}{{ texto|notacao }}")
        rendered = template.render(Context({"texto": "<b>I^2</b> * 2"}))
        self.assertEqual(rendered, "&lt;b&gt;I²&lt;/b&gt; · 2")
