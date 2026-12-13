"""Importa o formato editorial de novela com capa, índice e um capítulo por página."""

import argparse
import json
import re
import tempfile
from hashlib import sha256
from itertools import groupby
from pathlib import Path

import pymupdf


def require(condition, message):
    if not condition:
        raise ValueError(message)


def slug(value):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value):
        raise argparse.ArgumentTypeError("Use letras minúsculas, dígitos e hífen.")
    return value


def seconds(value):
    minutes, rest = value.split(":")
    require(0 <= int(rest) < 60, "Segundos inválidos.")
    return 60 * int(minutes) + int(rest)


def chapter(page, number, total, duration):
    blocks = []
    for block in page.get_text("dict", flags=pymupdf.TEXTFLAGS_TEXT)["blocks"]:
        runs = [
            (s["font"], s["text"].strip())
            for line in block["lines"]
            for s in line["spans"]
            if s["text"].strip()
        ]
        if runs:
            blocks.append(runs)

    def text(runs):
        return " ".join(s for _, s in runs)

    def verify(ok):
        require(ok, f"Confira o formato da página {page.number + 1}.")

    title = blocks[1]
    verify(len(title) == 3 and int(title[0][1]) == number and title[2][1] == duration)
    verify(text(blocks[3]).startswith("Elenco / "))
    cast = text(blocks[3]).split("/", 1)[1].strip().split(", ")
    verify(text(blocks[5]).startswith("GANCHO") and len(blocks[5]) >= 2)
    verify(text(blocks[-3]) == "DESCRIÇÃO PARA POSTAGEM")
    post = text(blocks[-2])
    verify(post.startswith(f"EP. {number:02}/{total} "))
    opening = blocks[5][0][1].split("/", 1)[1].strip()
    script = [{"who": opening, "text": text(blocks[5][1:])}]
    for block in blocks[6:-3]:
        # Nos capítulos densos a rubrica pode seguir a fala no mesmo bloco.
        for font, group in groupby(block, key=lambda s: s[0]):
            words = text(group)
            if font == "Lato-Italic":
                script.append({"text": words})
            elif font == "Lato-Bold":
                script.append({"who": words})
            else:
                verify(
                    font == "Lato-Regular"
                    and "who" in script[-1]
                    and "text" not in script[-1]
                )
                script[-1]["text"] = words
    verify(all(line.get("text") for line in script))
    return {
        "number": number,
        "title": title[1][1],
        "seconds": seconds(duration),
        "setting": text(blocks[2]),
        "cast": cast,
        "summary": text(blocks[4]),
        "script": script,
        "post": post,
    }


def parse(pdf):
    with pymupdf.open(pdf) as doc:
        lines = doc[0].get_text().splitlines()
        match = re.fullmatch(
            r"(\d+) EPISÓDIOS\s+/\s+(\d+) H (\d+) MIN (\d+) S\s+/\s+VÍDEO VERTICAL",
            lines[-3],
        )
        require(match and lines[-2].startswith("@"), "Capa de novela não reconhecida.")
        count, h, m, s = map(int, match.groups())
        index = re.findall(r"(?m)^(\d+)\n(\d+:\d\d)$", doc[1].get_text())
        require(len(index) == count == len(doc) - 2, "Confira o índice e as páginas.")
        chapters = []
        for i, (num, duration) in enumerate(index, 1):
            require(int(num) == i, "Capítulo ausente ou duplicado no índice.")
            chapters.append(chapter(doc[i + 1], i, count, duration))
        require(
            sum(c["seconds"] for c in chapters) == h * 3600 + m * 60 + s,
            "A soma das durações diverge da capa.",
        )
        story = {
            "title": " ".join(lines[2:-4]),
            "sourceHash": sha256(pdf.read_bytes()).hexdigest(),
            "chapters": chapters,
        }
        cover = doc[0].get_pixmap(matrix=pymupdf.Matrix(0.8, 0.8)).tobytes("png")
        return story, lines[-2], cover


def encode(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("pagina", type=slug)
    parser.add_argument("enredo", type=slug)
    parser.add_argument("--nome", required=True)
    parser.add_argument("--genero", default="Drama")
    args = parser.parse_args()
    directory = Path("local/paginas") / args.pagina
    dest = directory / args.enredo
    require(not dest.exists(), "Enredo já cadastrado. Nenhum arquivo substituído.")
    story, handle, cover = parse(args.pdf)
    directory.mkdir(parents=True, exist_ok=True)
    profile = directory / "pagina.json"
    metadata = {"title": args.nome, "genre": args.genero, "handle": handle}
    if profile.exists():
        require(
            json.loads(profile.read_text())["handle"] == handle,
            "O identificador da página diverge da capa.",
        )
    else:
        with profile.open("x", encoding="utf8") as f:
            f.write(encode(metadata))
    with tempfile.TemporaryDirectory(dir=directory, prefix=".import-") as tmp:
        stage = Path(tmp)
        (stage / "roteiro.json").write_text(encode(story), encoding="utf8")
        (stage / "capa.png").write_bytes(cover)
        stage.rename(dest)
    print(f"{len(story['chapters'])} capítulos importados em {dest}.")


if __name__ == "__main__":
    main()
