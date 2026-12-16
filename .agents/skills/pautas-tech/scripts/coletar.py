"""Leitura pública sob demanda. Sem autenticação, execução de código de terceiros ou postagem."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import html
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
from xml.etree import ElementTree as ET

UTC = timezone.utc
YC = "https://www.ycombinator.com"
GH = "https://github.com"
HN = "https://news.ycombinator.com/"
FORTUNE = "https://fortune.com/feed/fortune-feeds/?id=3230629"
FALLBACK = "https://news.google.com/rss/search?q=site%3Afortune.com%20when%3A7d&hl=en-US&gl=US&ceid=US%3Aen"
FONTES = {
    "hn": HN, "hn2": HN + "news?p=2", "show": HN + "show",
    "lob": "https://lobste.rs/hottest.json", "yc": YC + "/launches",
    "gitday": GH + "/trending?since=daily", "gitweek": GH + "/trending?since=weekly",
    "gitgo": GH + "/trending/go?since=weekly", "gitrust": GH + "/trending/rust?since=weekly",
    "ars": "https://feeds.arstechnica.com/arstechnica/index",
    "arss": "https://arstechnica.com/space/feed/",
    "sci": "https://feeds.arstechnica.com/arstechnica/science",
    "wsj": "https://feeds.content.dowjones.io/public/rss/RSSWSJD",
    "wsj2": "https://feeds.content.dowjones.io/public/rss/WSJcomUSBusiness",
    "wsjm": "https://feeds.content.dowjones.io/public/rss/RSSMarketsMain",
    "wired": "https://www.wired.com/feed/rss",
    "wiredsecurity": "https://www.wired.com/feed/category/security/latest/rss",
    "verge": "https://www.theverge.com/rss/index.xml",
    "fortune": FORTUNE,
}


def limpar(texto):
    return " ".join(html.unescape(re.sub(r"<[^>]*>", " ", texto or "")).split())[:280]


def link(url, base=""):
    if not url:
        return None
    u = urlsplit(urljoin(base, html.unescape(url)))
    if u.scheme not in ("https", "http") or not u.hostname or u.username or u.password:
        return None
    # Não persistir redirecionadores, parâmetros de rastreio, assinaturas ou credenciais.
    if u.hostname == "news.google.com" or re.search(r"signature|x-amz-|token=|credential|expires=", u.query, re.I):
        return None
    params = [(k, v) for k, v in parse_qsl(u.query)
              if (k == "id" and u.hostname == "news.ycombinator.com" and v.isdigit())
              or (k == "v" and u.hostname in ("www.youtube.com", "youtube.com") and re.fullmatch(r"[\w-]{11}", v))]
    return urlunsplit((u.scheme, u.netloc, u.path, urlencode(params), ""))


def data(valor):
    if not valor:
        return None
    if isinstance(valor, (int, float)):
        d = datetime.fromtimestamp(valor, UTC)
    else:
        try:
            d = datetime.fromisoformat(valor.replace("Z", "+00:00"))
        except ValueError:
            d = parsedate_to_datetime(valor)
    return (d if d.tzinfo else d.replace(tzinfo=UTC)).astimezone(UTC).isoformat(timespec="seconds")


def item(titulo, url, quando=None, **extra):
    return {k: v for k, v in dict(titulo=limpar(titulo), url=link(url), data=data(quando), **extra).items()
            if v is not None and v != ""}


def xml(raw, indireto=False):
    if b"<!DOCTYPE" in raw.upper():
        raise ValueError("XML com declaração de tipo")
    raiz = ET.fromstring(raw)
    for e in raiz.findall(".//{*}item") or raiz.findall("{*}entry"):
        if indireto and e.findtext("{*}source", "").strip().casefold() != "fortune":
            continue
        url = e.findtext("{*}link") or next(
            (a.get("href") for a in e.findall("{*}link") if a.get("rel", "alternate") == "alternate"), None)
        when = e.findtext("{*}pubDate") or e.findtext("{*}published") or e.findtext("{*}updated")
        yield item(e.findtext("{*}title"), url, when)


def achar(padrao, texto):
    m = re.search(padrao, texto, re.S)
    return m[1] if m else None


def registros(nome, raw):
    if nome in {"hn", "hn2", "show"}:
        for bloco in re.split(r'<tr[^>]+class="athing(?: submission)?"', raw.decode())[1:]:
            num = achar(r'id="(\d+)"', bloco)
            a = re.search(r'<span class="titleline"><a [^>]*?href="(.*?)"[^>]*>(.*?)</a>', bloco, re.S)
            if not num or not a:
                continue
            pontos = achar(r'class="score"[^>]*>(\d+) point', bloco)
            comentarios = achar(r'>(\d+)(?:&nbsp;|\s)comment', bloco)
            yield item(a[2], urljoin(HN, a[1]), achar(r'class="age" title="([^" ]+)', bloco),
                       debate=HN + "item?id=" + num, pontos=int(pontos) if pontos else None,
                       comentarios=int(comentarios or 0))
    elif nome == "lob":
        for e in json.loads(raw):
            yield item(e["title"], e.get("url") or e["comments_url"], e["created_at"],
                       debate=link(e["comments_url"]), pontos=e["score"], comentarios=e["comment_count"])
    elif nome == "yc":
        for e in json.loads(raw)["hits"]:
            c = e["company"]
            yield item(e["title"], YC + "/launches/" + e["slug"], e["created_at"],
                       empresa=link(YC + "/companies/" + c["slug"]), turma=c["batch"], votos=e["total_vote_count"])
    elif nome.startswith("yc-"):
        for e in json.loads(raw):
            yield item(e["name"] + " — " + e["one_liner"], YC + "/companies/" + e["slug"],
                       e.get("launched_at"), turma=e["batch"], indice="YC-OSS, confirmar na YC")
    elif nome.startswith("git"):
        for artigo in re.findall(r'<article\b.*?</article>', raw.decode(), re.S):
            repo = achar(r'<h2\b[^>]*>.*?href="/([\w.-]+/[\w.-]+)"', artigo)
            if not repo:
                continue
            ganho = achar(r'([\d,]+)\s+stars?\s+(?:today|this week)', artigo)
            yield item(repo, GH + "/" + repo, periodo="dia" if nome == "gitday" else "semana",
                       estrelas_periodo=int(ganho.replace(",", "")) if ganho else None,
                       resumo=limpar(achar(r'<p\b[^>]*>(.*?)</p>', artigo)))
    else:
        yield from xml(raw, nome == "fortuneNews")


def baixar(endereco):
    p = subprocess.run([
        "curl", "--disable", "-fsSL", "--proto", "=https", "--max-redirs", "4",
        "--max-filesize", "5242880", "--compressed", "--max-time", "24", endereco,
    ], capture_output=True)
    if p.returncode:
        codigo = achar(r"error: (\d{3})", p.stderr.decode(errors="replace"))
        raise ValueError("HTTP " + codigo if codigo else "curl " + str(p.returncode))
    return p.stdout


def consultar(fonte, desde, ate, obter=baixar):
    nome, endereco = fonte
    info = {"id": nome, "origem": endereco}
    try:
        try:
            rows = list(registros(nome, obter(endereco)))
            if not rows:
                raise ValueError("formato desconhecido")
        except (ValueError, ET.ParseError, KeyError, TypeError) as exc:
            if nome != "fortune":
                raise
            info.update(alternativa=FALLBACK, falha_direta=str(exc)[:50], indireto=True)
            rows = list(registros("fortuneNews", obter(FALLBACK)))
        if not rows:
            raise ValueError("sem registros, verificar fonte")
        # O índice de turmas é um inventário, não uma lista de notícias da semana.
        info["lidos"] = len(rows)
        info["itens"] = [
            dict(posicao=i, **v) for i, v in enumerate(rows, 1)
            if v.get("titulo") and (v.get("url") or info.get("indireto"))
            and (not v.get("data") or (v["data"] <= ate and (nome.startswith("yc-") or v["data"] >= desde)))
        ]
    except (ValueError, ET.ParseError, KeyError, TypeError, OSError) as exc:
        info.update(erro=str(exc)[:88], itens=[])
    return info


def resumir(fontes):
    # Alguns feeds indiretos só permitem extrair o título. O conjunto mede chaves, não fatos.
    chaves = [(item.get("url") or item["titulo"]).removesuffix("/")
              for f in fontes if not f["id"].startswith("yc-") for item in f["itens"]]
    return {
        "lidos": sum(f.get("lidos", 0) for f in fontes),
        "janela": len(chaves),
        "distintos": len(set(chaves)),
        "turmas": sum(len(f["itens"]) for f in fontes if f["id"].startswith("yc-")),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dias", type=int, default=7, help="Janela da triagem de notícias")
    parser.add_argument("--turma", action="append", default=[], help="Índice adicional. Ex. winter-2027")
    parser.add_argument("--fonte", action="append", choices=list(FONTES), help="Consultar apenas esta entrada")
    parser.add_argument("--saida", type=Path, required=True, help="Arquivo JSON local novo")
    args = parser.parse_args()
    if not 1 <= args.dias <= 365 or args.saida.exists():
        parser.error("Escolha de 1 a 365 dias e uma saída nova.")
    fontes = {k: FONTES[k] for k in args.fonte or FONTES}
    for turma in args.turma:
        if not re.fullmatch(r"(winter|spring|summer|fall)-20\d\d", turma):
            parser.error("Turma inválida.")
        fontes["yc-" + turma] = "https://yc-oss.github.io/api/batches/" + turma + ".json"
    t = datetime.now(UTC)
    inicio, fim = data((t - timedelta(days=args.dias)).isoformat()), data(t.isoformat())
    with ThreadPoolExecutor(max_workers=4) as pool:
        entradas = list(pool.map(lambda x: consultar(x, inicio, fim), fontes.items()))
    for fonte in entradas:
        print(fonte["id"], fonte.get("erro") or len(fonte["itens"]),
              "· XML indireto" if fonte.get("indireto") else "")
    with args.saida.open("x", encoding="utf8") as dest:
        json.dump({"inicio": inicio, "corte": fim, "leitura": resumir(entradas), "fontes": entradas},
                  dest, ensure_ascii=False, indent=2)
    if any("erro" in f for f in entradas):
        sys.exit(2)


if __name__ == "__main__":
    main()
