"""Registrar as fontes privadas e os componentes usados no episódio, a partir da raiz."""
import json,hashlib,struct
from pathlib import Path
p=Path(__file__).resolve().parent
destino=Path('local')/p.name
dados={}
for nome in ['Lia-fonte','Caio-fonte','Lia','Caio','Casa','Hall','Sacola','Tablet']:
    path=destino/(nome+'.glb')
    b=path.read_bytes()
    assert b[:4]==b'glTF' and struct.unpack_from('<I',b,8)[0]==len(b)
    gl=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
    info={'sha256':hashlib.sha256(b).hexdigest(),'malhas':len(gl['meshes'])}
    if nome.startswith(('Lia','Caio')):
        meta=gl['asset']['extras']
        assert 'Canino3d' in meta['author'] and 'CC-BY-4.0' in meta['license']
        info.update(autor='Canino3d',origem=meta['source'],licenca='CC BY 4.0',articulacoes=len(gl['skins'][0]['joints']))
        if not nome.endswith('-fonte'):
            info.update(fonte=nome+'-fonte.glb',adaptacao='library/objects/natal_elenco.py',expressoes=gl['meshes'][1]['extras']['targetNames'])
    else:info.update(origem='library/objects/natal.py',autor='ThreeDim',fonte='Natal.blend')
    dados[nome]=info
for nome,path in [('dialogo',Path('local/pautas/amigo-secreto/dialogo.mp3')),('foto',Path('local/biblioteca/lspr/gabriel.jpg'))]:
    dados[nome]={'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
(p/'modelos.json').write_text(json.dumps(dados,ensure_ascii=False,indent=2)+'\n')
planos=json.loads(Path('local/pautas/amigo-secreto/vozes.json').read_text())['planos']
(p/'narracao.txt').write_text('\n'.join(f"{z['personagem']} — {z['fala']}" for z in planos)+'\n')
