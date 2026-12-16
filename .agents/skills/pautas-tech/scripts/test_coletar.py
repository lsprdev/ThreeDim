"""Provas pequenas e sem rede para os formatos do coletor."""
from datetime import datetime
import unittest

import coletar as c

COMECO = "2026-12-09T20:00:00+00:00"
FIM = "2026-12-16T20:00:00+00:00"


def serie(nome, raw):
    return list(c.registros(nome, raw.encode()))


class Coleta(unittest.TestCase):
    def test_rss_atom_e_fuso(self):
        rss = '<rss><channel><item><title>Nova TV</title><link>https://example.org/tv?utm_source=x</link>' \
              '<pubDate>Tue, 15 Dec 2026 18:00:00 -0300</pubDate></item></channel></rss>'
        atom = '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Nova TV</title>' \
               '<link rel="self" href="https://example.org/feed"/><link rel="alternate" href="https://example.org/tv"/>' \
               '<published>2026-12-15T21:00:00Z</published></entry></feed>'
        a = serie("ars", rss)
        self.assertEqual(a, serie("verge", atom))
        self.assertEqual(a[0]["url"], "https://example.org/tv")
        self.assertEqual(datetime.fromisoformat(a[0]["data"]).hour, 21)

    def test_fortune_isola_indireto(self):
        def buscar(url):
            if url == c.FORTUNE:
                raise ValueError("HTTP 403")
            return (b"<rss><item><source>Fortune</source><title>Titulo</title>"
                    b"<link>https://news.google.com/articles/abc</link></item>"
                    b"<item><source>Outra</source><title>Outro</title></item></rss>")
        r = c.consultar(("fortune", c.FORTUNE), COMECO, FIM, buscar)
        self.assertTrue(r["indireto"])
        self.assertEqual(r["falha_direta"], "HTTP 403")
        self.assertEqual(r["itens"], [{"posicao": 1, "titulo": "Titulo"}])

    def test_hn_e_lobsters(self):
        linha = '<tr class="athing submission" id="11"><span class="titleline"><a href="item?id=11">' \
                'A &amp; B</a></span><span class="score">45 points</span>' \
                '<span class="age" title="2026-12-15T23:01:01"></span><a>13&nbsp;comments</a>'
        a = serie("hn2", linha)[0]
        self.assertEqual(a["url"], a["debate"])
        self.assertEqual((a["pontos"], a["comentarios"], a["titulo"]), (45, 13, "A & B"))
        b = serie("lob", '[{"title":"Alfa","url":"","comments_url":"https://lobste.rs/s/z",'
                        '"created_at":"2026-12-15T20:01:01-03:00","score":1,"comment_count":0}]')[0]
        self.assertEqual(a["data"], b["data"])
        self.assertEqual(b["url"], b["debate"])

    def test_yc_lancamento_e_turma_sao_distintos(self):
        a = serie("yc", '{"hits":[{"title":"Beta","slug":"x","created_at":"2026-12-13T00:00:00Z",'
                        '"company":{"batch":"Summer 2023","slug":"a"},"total_vote_count":1}]}')[0]
        self.assertEqual(a["turma"], "Summer 2023")
        self.assertIn("/companies/a", a["empresa"])
        self.assertIn("/launches/x", a["url"])
        b = c.consultar(("yc-winter-2027", "abc"), COMECO, FIM, lambda _: (
            b'[{"name":"Beta","one_liner":"C","slug":"b","launched_at":1795140522,"batch":"Winter 2027"}]'))
        self.assertEqual(b["itens"][0]["turma"], "Winter 2027")
        self.assertIn("indice", b["itens"][0])

    def test_estrelas_da_semana_nao_sao_total(self):
        pagina = '<article><h2><a href="/org/app">App</a></h2><p>Exemplo</p>' \
                 '<span>30,000</span><span>1,203 stars this week</span></article>'
        entrada = serie("gitgo", pagina)[0]
        self.assertEqual(entrada["estrelas_periodo"], 1203)
        self.assertNotIn("data", entrada)

    def test_corte_e_indisponibilidade(self):
        rss = "<rss>" + "".join(
            f"<item><title>{d}</title><link>https://example.org/</link><pubDate>{d}</pubDate></item>"
            for d in [COMECO, FIM, "2026-12-10T02:00:00Z", "2026-12-17T00:00:00Z", "2026-12-02T00:00:00Z"]) + "</rss>"
        r = c.consultar(("wsj", "x"), COMECO, FIM, lambda _: rss.encode())
        self.assertEqual(len(r["itens"]), 3)
        r = c.consultar(("wsj", "x"), COMECO, FIM, lambda _: b"<html/>")
        self.assertIn("erro", r)

    def test_volume_deduplica_sem_contar_turmas_como_noticias(self):
        fontes = [
            {"id": "hn", "lidos": 2, "itens": [{"url": "https://a.example/"}]},
            {"id": "show", "lidos": 1, "itens": [{"url": "https://a.example"}]},
            {"id": "fortune", "lidos": 1, "itens": [{"titulo": "Beta"}]},
            {"id": "yc-fall-2026", "lidos": 1, "itens": [{"url": "https://b.example"}]},
            {"id": "ars", "erro": "HTTP 503", "itens": []},
        ]
        self.assertEqual(c.resumir(fontes), {"lidos": 5, "janela": 3, "distintos": 2, "turmas": 1})

    def test_dados_externos(self):
        self.assertIsNone(c.link("javascript:alert(1)"))
        self.assertIsNone(c.link("https://example.org/abc?signature=nao-guardar"))
        self.assertIsNone(c.link("https://usuario@example.org/"))
        self.assertEqual(c.link("https://news.ycombinator.com/item?id=24&ref=hj"),
                         "https://news.ycombinator.com/item?id=24")
        with self.assertRaises(ValueError):
            serie("wired", "<!DOCTYPE test><rss/>")


if __name__ == "__main__":
    unittest.main()
