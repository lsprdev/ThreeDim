"""Gera o mosaico e testa o vídeo entregue. Executar na raiz com o ambiente de fontes.md."""

import argparse
import json
from importlib.metadata import version
from pathlib import Path

import cv2
import numpy as np
import qrcode
import zxingcpp

base = Path(__file__).resolve().parent
texto = "@observeacena"
pacotes = ["qrcode", "numpy", "opencv-python-headless", "zxing-cpp"]


def salvar(caminho, dados):
    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n")


def construir():
    opcoes = {
        "version": 5,
        "error_correction": qrcode.constants.ERROR_CORRECT_H,
        "box_size": 1,
        "border": 0,
        "mask_pattern": 2,
    }
    gerador = qrcode.QRCode(**opcoes)
    gerador.add_data(texto, optimize=0)
    gerador.make(fit=False)
    original = np.array(gerador.get_matrix(), np.uint8)
    assert original.shape == (37, 37)
    assert all(np.sum(original[p : p + 7, p : p + 7]) == 33 for p in (0, 15))

    # Modificar a saída do codificador, um bit de cada vez, após gerar a
    # redundância. Localiza o bit inclusive com a máscara, sem tocar nos alvos.
    bits = []
    for byte in range(len(gerador.data_cache)):
        for bit in range(8):
            espelho = qrcode.QRCode(**opcoes)
            espelho.data_cache = gerador.data_cache.copy()
            espelho.data_cache[byte] ^= 1 << bit
            espelho.makeImpl(False, 2)
            diferenca = np.argwhere(original != np.array(espelho.modules))
            assert len(diferenca) == 1
            y, x = map(int, diferenca[0])
            bits.append((x, y, byte, bit))
    blocos = qrcode.base.rs_blocks(5, opcoes["error_correction"])
    dados = sum(b.data_count for b in blocos)
    assert dados == 46 and len(bits) == 134 * 8
    extras = np.zeros_like(original)
    mensagem = np.zeros_like(original)
    # Posição dos bytes antes do entrelaçamento dos quatro blocos RS.
    posicoes = [
        sum(b.data_count for b in blocos[:bl]) + i
        for i in range(12)
        for bl, b in enumerate(blocos)
        if i < b.data_count
    ]
    erros = {}
    for x, y, byte, bit in bits:
        if byte >= dados:
            extras[y, x] = 1
        elif 12 <= posicoes[byte] * 8 + 7 - bit < 12 + len(texto.encode()) * 8:
            mensagem[y, x] = 1
        if 15 <= x < 22 and 15 <= y < 22 and original[y, x]:
            erros.setdefault(byte, []).append((x, y))
    assert sum(map(len, erros.values())) == 33
    assert not np.any(extras[:7, :7])
    assert int(np.sum(mensagem)) == 104 and not np.any(mensagem[15:22, 15:22])
    verificar(gerador.data_cache, bits, original, blocos, posicoes)

    def linhas(m):
        return ["".join(map(str, row)) for row in m]

    return {
        "texto": texto,
        "versao": 5,
        "nivel": "H",
        "mascara": 2,
        "margem": 4,
        "modulos": linhas(original),
        "redundancia": linhas(extras),
        "mensagem": linhas(mensagem),
        "bytesAfetadosB": {str(k): [f"{x},{y}" for x, y in erros[k]] for k in sorted(erros)},
    }


def verificar(bytes_qr, bits, original, blocos, posicoes):
    from qrcodegen import QrCode, QrSegment
    from reedsolo import RSCodec

    outro = QrCode.encode_segments(
        [QrSegment.make_bytes(texto.encode())], QrCode.Ecc.HIGH, 5, 5, 2, False
    )
    assert all(original[j, i] == outro.get_module(i, j) for i in range(37) for j in range(37))
    danificado = list(bytes_qr)
    for x, y, byte, bit in bits:
        if 15 <= x < 22 and 15 <= y < 22 and original[y, x]:
            danificado[byte] ^= 1 << bit
    dados = [0] * 46
    for k, i in enumerate(posicoes):
        dados[i] = danificado[k]
    dados_finais = bytearray()
    total_erros = 0
    for bl, bloco in enumerate(blocos):
        ini = sum(b.data_count for b in blocos[:bl])
        trecho = dados[ini : ini + bloco.data_count]
        paridade = danificado[46 + bl :: 4]
        assert len(paridade) == 22
        recuperado, corrigido, erros = RSCodec(22).decode(trecho + paridade)
        assert corrigido[bloco.data_count :] == bytearray(bytes_qr[46 + bl :: 4])
        assert recuperado == bytearray(trecho)
        total_erros += len(erros)
        dados_finais.extend(recuperado)
    assert total_erros == 10
    texto_bits = "".join(f"{b:08b}" for b in dados_finais)
    assert texto_bits[:4] == "0100"
    tamanho = int(texto_bits[4:12], 2)
    assert (
        bytes(int(texto_bits[i : i + 8], 2) for i in range(12, 12 + tamanho * 8, 8)).decode()
        == texto
    )


def ler(im):
    z = zxingcpp.read_barcode(im, formats=zxingcpp.BarcodeFormat.QRCode)
    c = cv2.QRCodeDetector().detectAndDecode(im)[0]
    return [z.text if z else None, c or None]


def referencia(matriz):
    testes = {}
    for nome, p in [("original", None), ("A", 0), ("B", 15)]:
        m = np.array([list(s) for s in matriz["modulos"]], np.uint8)
        if p is not None:
            m[p : p + 7, p : p + 7] = 0
        im = np.kron(255 - np.pad(m, 4) * 255, np.ones((20, 20), np.uint8))
        testes[nome] = ler(im)
        assert testes[nome] == [None if nome == "A" else texto] * 2
    return testes


def prova(video, m):
    """Testa cada quadro dos dois planos isolados, sem recortar ou corrigir perspectiva."""
    import hashlib
    import subprocess as sp
    from time import monotonic

    edicao = json.loads((base / "edicao.json").read_text())
    intervalos = {
        p["id"][-1]: [p["frame"], edicao["planos"][i + 1]["frame"]]
        for i, p in enumerate(edicao["planos"])
        if p["id"] in ("leituraA", "leituraB")
    }
    assert intervalos["A"][1] == intervalos["B"][0]
    comeco, fim = intervalos["A"][0], intervalos["B"][1]
    larguras = [1080, 720, 540]
    saida = {
        "pacotes": {s: version(s) for s in pacotes + ["qrcodegen", "reedsolo"]},
        "controle": referencia(m),
        "sha256": hashlib.sha256(video.read_bytes()).hexdigest(),
        "intervalosComFimExclusivo": intervalos,
        "ordem": ["ZXing-C++", "OpenCV"],
        "leiturasComTextoCorreto": {l: {c: [0, 0] for c in intervalos} for l in larguras},
        "texto": texto,
        "quadros": fim - comeco,
    }
    t0 = monotonic()
    # Amostras de luminância BT.709 do filme entregue. Não usa a matriz como entrada dos leitores.
    cmd = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-i",
        str(video),
        "-an",
        "-vf",
        # Reiniciar os PTS evita que o muxer preencha o início com cópias do primeiro quadro.
        f"trim=start_frame={comeco}:end_frame={fim},setpts=PTS-STARTPTS,format=gray",
        "-fps_mode",
        "passthrough",
        "-f",
        "rawvideo",
        "pipe:1",
    ]
    with sp.Popen(cmd, stdout=sp.PIPE) as proc:
        for i in range(comeco, fim):
            nome = "A" if i < intervalos["A"][1] else "B"
            esperado = [None if nome == "A" else texto] * 2
            full = np.frombuffer(proc.stdout.read(1080 * 1920), np.uint8).reshape((1920, 1080))
            for l in larguras:
                im = (
                    full
                    if l == 1080
                    else cv2.resize(full, (l, l * 16 // 9), interpolation=cv2.INTER_AREA)
                )
                leituras = ler(im)
                for k, valor in enumerate(leituras):
                    if valor == texto:
                        saida["leiturasComTextoCorreto"][l][nome][k] += 1
                if leituras != esperado:
                    raise ValueError(
                        f"Resultado divergente no quadro {i} de {nome}, largura {l}: {leituras!r}"
                    )
        assert proc.stdout.read(1) == b"" and proc.wait() == 0
    print(
        "Leituras por largura",
        saida["leiturasComTextoCorreto"],
        "em",
        round(monotonic() - t0, 2),
        "s",
    )
    return saida


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--gerar", action="store_true")
    ap.add_argument("--video", type=Path)
    ap.add_argument("--relatorio", type=Path)
    args = ap.parse_args()
    matriz = construir()
    print("Dois leitores", referencia(matriz))
    print("Bytes afetados em B", list(matriz["bytesAfetadosB"]))
    if args.gerar:
        salvar(base / "matriz.json", matriz)
    else:
        assert matriz == json.loads((base / "matriz.json").read_text())

    if args.video:
        resultado = prova(args.video, matriz)
        if args.relatorio:
            salvar(args.relatorio, resultado)
