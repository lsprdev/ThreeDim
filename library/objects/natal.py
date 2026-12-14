"""Cozinha e corredor de Natal. Primitivas adaptadas de firma.py."""

import sys
from math import cos, pi, sin, tau
from pathlib import Path
from random import Random

import bmesh
import bpy
from mathutils import Matrix, Vector

if not bpy.app.background:
    raise RuntimeError("Execute em segundo plano.")
bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(sys.argv[sys.argv.index("--") + 1])
out.mkdir(parents=True, exist_ok=True)
s = bpy.context.scene
s.unit_settings.system = "METRIC"
rng = Random(73)
materiais = {}
grupos = {}
fixos = {}
font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Bold.ttf")


def v(x, y, z):
    return Vector((x, -z, y))


def mat(nome):
    if nome not in materiais:
        cor = nome.split("/")[0]
        rgb = [(int(cor[i : i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
        m = bpy.data.materials.new(nome)
        m.diffuse_color = (*rgb, 1)
        m.roughness = 0.32 if "/p" in nome or "/m" in nome else 0.72
        m.metallic = 0.7 if "/m" in nome else 0
        m.use_nodes = True
        bs = m.node_tree.nodes["Principled BSDF"]
        bs.inputs["Base Color"].default_value = (*rgb, 1)
        bs.inputs["Metallic"].default_value = 0.7 if "/m" in nome else 0
        bs.inputs["Roughness"].default_value = (
            0.32 if "/p" in nome or "/m" in nome else 0.72
        )
        if "/l" in nome:
            bs.inputs["Emission Color"].default_value = (*rgb, 1)
            bs.inputs["Emission Strength"].default_value = 2.9
        materiais[nome] = m
    return materiais[nome]


def grupo(nome):
    global pai
    pai = bpy.data.objects.new(nome, None)
    s.collection.objects.link(pai)
    grupos[nome] = pai
    return pai


def criar(bm, p, m, nome="", rot=(0, 0, 0), liso=False):
    me = bpy.data.meshes.new(nome or m)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nome or "Peça", me)
    ob.location = v(*p)
    ob.rotation_euler = v(*rot)
    ob.parent = pai
    s.collection.objects.link(ob)
    ob.data.materials.append(mat(m))
    if liso:
        for face in me.polygons:
            face.use_smooth = True
    if not nome:
        fixos.setdefault((pai.name, m), []).append(ob)
    return ob


def caixa(p, d, m, r=0, nome="", rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((d[0], d[2], d[1], 1)))
    if r:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=min(r, min(d) * 0.488),
            segments=5 if r > 0.01 else 3,
            profile=0.5,
            affect="EDGES",
        )
    ob = criar(bm, p, m, nome, rot, bool(r))
    if r:
        mod = ob.modifiers.new("Normais", "WEIGHTED_NORMAL")
        mod.weight = 80
    return ob


def disco(p, r, h, m, eixo="y", nome="", r2=None, n=40):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=n,
        radius1=r,
        radius2=r if r2 is None else r2,
        depth=h,
    )
    ob = criar(
        bm,
        p,
        m,
        nome,
        {"z": (pi / 2, 0, 0), "x": (0, 0, -pi / 2), "y": (0, 0, 0)}[eixo],
    )
    for f in ob.data.polygons:
        f.use_smooth = len(f.vertices) == 4
    return ob


def bola(p, d, m, nome="", rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(
        bm,
        u_segments=32,
        v_segments=18,
        radius=1,
        matrix=Matrix.Diagonal((d[0], d[2], d[1], 1)),
    )
    return criar(bm, p, m, nome, rot, True)


def fio(pontos, r, m, nome="", fechado=False):
    cr = bpy.data.curves.new("Perfil", "CURVE")
    cr.dimensions = "3D"
    cr.bevel_depth = r
    cr.bevel_resolution = 2
    cr.resolution_u = 4
    cr.use_fill_caps = True
    pol = cr.splines.new("POLY")
    pol.points.add(len(pontos) - 1)
    for a, b in zip(pol.points, pontos):
        a.co = (*v(*b), 1)
    pol.use_cyclic_u = fechado
    ob = bpy.data.objects.new(nome or "Friso", cr)
    s.collection.objects.link(ob)
    ob.parent = pai
    cr.materials.append(mat(m))
    if not nome:
        fixos.setdefault((pai.name, m), []).append(ob)
    return ob


def aro(x, y, z, r, esp, m):
    fio(
        [(x + r * cos(i * tau / 80), y + r * sin(i * tau / 80), z) for i in range(80)],
        esp,
        m,
        fechado=True,
    )


def tela(nome, x, y, z, w, h, cor, topo=False):
    bm = bmesh.new()
    vs = [
        bm.verts.new(v(a * w / 2, 0 if topo else b * h / 2, -b * h / 2 if topo else 0))
        for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    face = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new()
    for loop, par in zip(face.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        loop[uv].uv = par
    return criar(bm, (x, y, z), cor, nome)


def letras(txt, p, tam, cor, topo=False):
    data = bpy.data.curves.new("Letras", "FONT")
    data.body = txt
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.font = font
    data.size = tam
    data.materials.append(mat(cor))
    ob = bpy.data.objects.new(txt, data)
    s.collection.objects.link(ob)
    ob.location = v(*p)
    if not topo:
        ob.rotation_euler.x = pi / 2
    ob.parent = pai
    fixos.setdefault((pai.name, cor), []).append(ob)
    return ob


branco = "F0F2ED/p"
marfim = "ECE4D8"
noite = "152434"
preto = "101723"
aco = "A1B3BF/m"
azul = "264455"
laranja = "F5793E"
ouro = "D9A467/m"
cobre = "CE703D/m"
verde = "71E1ED/l"
quente = "FFA553/l"
madeira = "A36742"

c=caixa
verde='104943';pin='0A5B42';baga='BE182F/p';brilho='FFCB68/l'
def presente(x,y,z,t,cor):
    c((x,y+t*.43,z),(t,t*.86,t),cor,.006)
    c((x,y+t*.82,z),(t*1.03,t*.13,t*1.03),cor,.004)
    for w,d in [(1.04,.135),(.135,1.04)]:
        c((x,y+t*.45,z),(t*w,t*.9,t*d),ouro,.003)
    for h in [-1,1]:
        bola((x+h*t*.12,y+t*.96,z),(.16*t,.067*t,.072*t),ouro,rot=(0,0,h*.45))
def cordao(x,y,z,w,baixo):
    pontos=[(x+w*i/36,y-baixo*sin(pi*i/36),z) for i in range(37)]
    fio(pontos,.004,verde)
    for i,(a,b,d) in enumerate(pontos[::2]):
        bola((a,b-.02,d),(.022,.03,.022),brilho if i%3 else 'FF8648/l')
def arvore(x,z):
    disco((x,.4,z),.075,.65,'6B3623')
    for i in range(6):
        y=.6+i*.245;r=.59-i*.077
        disco((x,y,z),r,.58,['075340','0B6B4A','125944'][i%3],r2=.023,n=14)
        for j in range(15):
            a=j*tau/15+i
            tx=x+sin(a)*r*.91;tz=z+cos(a)*r*.91
            bola((tx,y-.15,tz),(.048,)*3,[baga,ouro,'FCE7C3/p'][j%3])
            bola((tx,y-.24,tz),(.024,)*3,brilho)
    fio([(x+(.18 if i%2==0 else .08)*sin(i*pi/5),2.19+(.18 if i%2==0 else .08)*cos(i*pi/5),z) for i in range(10)],.019,brilho,fechado=True)
    for i in range(4):presente(x-.45+.28*i,0,z+.34,rng.uniform(.21,.31),[baga,verde,marfim,'C87836'][i])
for sala in ('Casa','Hall'):
    grupo(sala)
    for i in range(20):
        c((.32*i-3,-.03,0),(.319,.06,9),['996446','8C573A','A56E4E'][i%3],.002)
    c((0,1.65,-2.05),(6,3.3,.1),verde if sala=='Casa' else '2E5166')
    for side in [-1,1]:
        c((2.95*side,1.65,0),(.12,3.3,7),'19434B')
    for y in [.06,.89,2.69]:
        c((0,y,-1.968),(6,.083,.08),ouro if y==.89 else marfim,.009)
    for j in range(29):c((-2.8+.2*j,.45,-1.98),(.018,.8,.025),'15404A',.003)
    if sala=='Casa':
        c((-.63,.46,-1.67),(3.2,.9,.57),'345D57',.02)
        c((-.63,.94,-1.67),(3.32,.08,.65),'FFDFC2',.016)
        for i in range(7):
            x=-2.02+i*.46
            c((x,2.04,-1.79),(.45,.83,.34),'30665B',.012)
            c((x,2.04,-1.61),(.38,.75,.018),'205246',.012)
            c((x,1.75,-1.57),(.105,.017,.035),ouro,.006)
            disco((x,1.1,-1.63),.08,.24,[marfim,baga,'87AC8D'][i%3])
            disco((x,1.225,-1.63),.086,.025,ouro)
        c((-.69,1.622,-1.6),(3.18,.021,.04),brilho)
        cordao(-2.2,2.55,-1.5,3.28,.42)
        arvore(.77,-1.06)
        for x in [-.74,1.54]:
            disco((x,2.8,-1.15),.008,1,preto)
            disco((x,2.29,-1.15),.15,.23,ouro,r2=.036)
            bola((x,2.19,-1.15),(.073,)*3,brilho)
        c((0,.935,.55),(2.6,.075,.61),'AD6B47',.02)
        c((0,.46,.70),(2.5,.93,.15),verde,.01)
        presente(-.46,.98,.48,.22,baga)
    else:
        # Porta ao fundo. O enquadramento inicial esconde o corredor.
        for x in [-1.62,.05,1.72]:
            c((x,1.15,-1.91),(1.245,2.30,.13),marfim,.018)
            c((x,1.11,-1.822),(1.12,2.22,.068),'762837',.014)
            for y in [.56,1.59]:
                c((x,y,-1.78),(.90,.88,.044),'A14A41',.023)
                c((x,y,-1.75),(.83,.81,.038),'783036',.021)
            disco((x-.45,1.04,-1.71),.055,.08,ouro,'z')
            handle=c((x-.38,1.04,-1.661),(.19,.028,.036),ouro,.012,'Macaneta' if x==.05 else '')
            if x==.05:
                handle.data.transform(Matrix.Translation((.07,0,0)))
                handle.location.x-=.07
                disco((x-.45,.927,-1.714),.039,.054,ouro,'z')
                disco((x-.45,.927,-1.68),.022,.02,preto,'z')
                c((x-.45,.927,-1.665),(.005,.024,.005),ouro,.001)
            letras('24' if x==.05 else '25',(x,2.126,-1.763),.10,ouro)
            c((x,.009,-1.4),(.91,.018,.53),'A07850',.006)
        for x in [-.78,.87]:
            c((x,1.74,-1.9),(.13,.4,.14),ouro,.02)
            disco((x,1.75,-1.8),.074,.31,'FFF2CE/l')
        cordao(-1.71,2.63,-1.59,3.56,.23)
        for i in range(48):
            a=i*tau/48
            bola((.05+.283*sin(a),1.58+.283*cos(a),-1.654),(.063,.061,.05),[pin,verde,'146F57'][i%3])
            if i%3==0:bola((.05+.275*sin(a),1.58+.275*cos(a),-1.592),(.025,)*3,ouro if i%2 else baga)
        arvore(-1.23,-1.0)
        presente(1.11,0,-.87,.38,baga)
grupo("Sacola")
for i in [-1,1]:
    x=i*.07
    c((x,-.29,0),(.138,.301,.25),baga if i==1 else verde,.009)
    c((x,-.226,.128),(.138,.027,.005),ouro,.001)
    c((x,-.29,.128),(.026,.30,.005),ouro,.001)
    for lado in [-1,1]:
        fio([(x+lado*.034,-.15,-.07),(x/3,-.005,-.025),(0,0,0),(x/3,-.005,.035),(x+lado*.034,-.15,.07)],.007,ouro)
    presente(x,-.21,0,.123,marfim)
grupo("Fone")
c((0,0,0),(.09,.181,.014),'143636',.007)
c((0,0,.006),(.086,.177,.005),preto,.002)
tela("Visor",0,0,.0088,.08,.165,preto)
disco((-.025,.061,-.008),.011,.009,preto,'z')
grupo("Tablet")
c((0,0,0),(.25,.375,.017),ouro,.008)
c((0,0,.006),(.245,.37,.009),preto,.004)
tela("Painel",0,0,.011,.229,.347,preto)
disco((0,.18,.012),.002,.001,aco,'z')
# Apoio dobrável do tablet na bancada.
c((0,-.181,-.045),(.18,.008,.112),ouro,.003)
c((0,-.101,-.05),(.13,.188,.009),ouro,.004,rot=(.47,0,0))
# Aplicar modificadores e agrupar apenas as superfícies que não animam separadamente.
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
for (g, material), obs in fixos.items():
    partes = []
    for obj in obs:
        mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(deps), depsgraph=deps)
        mesh.transform(obj.matrix_local)
        partes.append(mesh)
    bm = bmesh.new()
    for mesh in partes:
        bm.from_mesh(mesh)
    for obj in obs:
        bpy.data.objects.remove(obj, do_unlink=True)
    pai = grupos[g]
    modelo = criar(bm, (0, 0, 0), material, "Detalhe_" + g)
    for mesh in partes:
        bpy.data.meshes.remove(mesh)
bpy.context.view_layer.update()
lugares={'Hall':(7,0,0),'Tablet':(0,1.165,.42),'Sacola':(7.33,.92,.3),'Fone':(-.28,1.18,.33)}
for nome, raiz in grupos.items():
    bpy.ops.object.select_all(action="DESELECT")
    for obj in (raiz, *raiz.children_recursive):
        obj.select_set(True)
    bpy.context.view_layer.objects.active = raiz
    bpy.ops.export_scene.gltf(
        filepath=str(out / (nome + ".glb")),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_apply=True,
        export_texcoords=True,
        export_cameras=False,
    )
for nome, xyz in lugares.items():
    grupos[nome].location = v(*xyz)
s.world = bpy.data.worlds.new("Noite")
s.world.color = (0.05, 0.09, 0.16)
for p, cor, forca in [
    ((-1.9, 2, 1.86), (0.28, 0.63, 1), 100),
    ((1.56, 2.92, 1.4), (1, 0.64, 0.38), 100),
]:
    bpy.ops.object.light_add(type="AREA", location=v(*p))
    ob = bpy.context.object
    ob.data.energy = forca
    ob.data.color = cor
    ob.data.size = 1.8
    ob.rotation_euler = (
        (v(0, 1.42, -1.06) - ob.location).to_track_quat("-Z", "Y").to_euler()
    )
bpy.ops.object.camera_add(location=v(-0.22, 1.603, 3.64))
s.camera = bpy.context.object
s.camera.data.lens = 34
s.camera.rotation_euler = (
    (v(0, 1.42, -1.06) - s.camera.location).to_track_quat("-Z", "Y").to_euler()
)
for area in bpy.context.screen.areas:
    if area.type == "VIEW_3D":
        space = area.spaces.active
        space.overlay.show_overlays = False
        space.region_3d.view_perspective = "CAMERA"
        space.shading.type = "MATERIAL"
bpy.ops.outliner.orphans_purge(do_recursive=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out / "Natal.blend"), compress=True)
