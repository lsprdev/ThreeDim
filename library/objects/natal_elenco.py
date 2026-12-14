"""Adaptação facial dos dois GLBs CC BY de Canino3d, conservando os pesos importados."""
import bpy,sys,math
from pathlib import Path
from mathutils import Vector, Matrix
base=Path('local/013-amigo-secreto').resolve()
def bell(x): return math.exp(-x*x)
# Exportar apenas as chaves sobre o GLB original. Assim os nós intermediários,
# matrizes inversas do esqueleto, pesos, materiais e texturas continuam intactos.
import struct,json
from mathutils.kdtree import KDTree
def exportar(nome):
    raw=(base/(nome+'-fonte.glb')).read_bytes()
    end=20+struct.unpack_from('<I',raw,12)[0]
    gl=json.loads(raw[20:end])
    buf=bytearray(raw[end+8:])
    for mesh in gl['meshes']:
        prim=mesh['primitives'][0]
        if 'material' not in prim:continue
        mat=gl['materials'][prim['material']]['name']
        if mat not in ('Std_Skin_Head','Std_Eyelash'):continue
        ob=next(o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name==mat)
        ks=ob.data.shape_keys.key_blocks
        w=matrizes[mat]
        tree=KDTree(len(ks[0].data))
        for i,v in enumerate(ks[0].data):tree.insert(w@v.co,i)
        tree.balance()
        a=gl['accessors'][prim['attributes']['POSITION']]
        view=gl['bufferViews'][a['bufferView']]
        off=view.get('byteOffset',0)+a.get('byteOffset',0)
        xyz=[struct.unpack_from('<fff',buf,off+i*view.get('byteStride',12)) for i in range(a['count'])]
        # Centro e escala do espaço original do FBX.
        scale=(max((w@v.co).x for v in ks[0].data)-min((w@v.co).x for v in ks[0].data))/(a['max'][0]-a['min'][0])
        origem=min((w@v.co).z for v in ks[0].data)-scale*a['min'][1]
        mapa=[tree.find(Vector((x*scale,-z*scale,y*scale+origem))) for x,y,z in xyz]
        print('DISTANCIA',nome,mat,max(m[2] for m in mapa))
        assert max(m[2] for m in mapa)<.0015
        prim['targets']=[]
        mesh['weights']=[0.0]*(len(ks)-1)
        mesh.setdefault('extras',{})['targetNames']=[k.name for k in list(ks)[1:]]
        for k in list(ks)[1:]:
            delta=[]
            for _,i,_ in mapa:
                x,y,z=w.to_3x3()@(k.data[i].co-ks[0].data[i].co)/scale
                delta.append((x,z,-y))
            pos=len(buf)
            buf.extend(b''.join(struct.pack('<fff',*v) for v in delta))
            gl['bufferViews'].append(dict(buffer=0,byteOffset=pos,byteLength=len(buf)-pos,target=34962))
            prim['targets'].append({'POSITION':len(gl['accessors'])})
            gl['accessors'].append(dict(bufferView=len(gl['bufferViews'])-1,componentType=5126,count=len(delta),type='VEC3',min=list(map(min,zip(*delta))),max=list(map(max,zip(*delta)))))
    gl['buffers'][0]['byteLength']=len(buf)
    js=json.dumps(gl,separators=(',',':')).encode()
    js+=b' '*(-len(js)%4)
    (base/(nome+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(buf),len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\x00')+buf)

for nome in ['Lia','Caio']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(base/(nome+'-fonte.glb')),merge_vertices=False)
    bpy.context.view_layer.update()
    if nome=='Caio':
        # Compensar o nó pai do FBX que chega deitado ao Blender.
        giro=Matrix.Translation((0,-.03076,-.98115)) @ Matrix.Rotation(-math.pi/2,4,'X')
        for raiz in bpy.context.scene.objects:
            if raiz.parent is None: raiz.matrix_world=giro@raiz.matrix_world
        bpy.context.view_layer.update()
    matrizes={}
    eye,half,lip=(1.744,.037,1.676) if nome=='Lia' else (1.599,.032,1.532)
    for ob in list(bpy.context.scene.objects):
        if ob.type!='MESH' or not ob.data.materials: continue
        mat=ob.data.materials[0].name
        if mat not in ['Std_Skin_Head','Std_Eyelash']:continue
        w=ob.matrix_world.copy();matrizes[mat]=w
        back=w.inverted().to_3x3()
        ob.shape_key_add(name='Base')
        for key in ['Piscar','Sorriso','Duvida','Bico']:
            k=ob.shape_key_add(name=key,from_mix=False)
            for idx,vert in enumerate(k.data):
                vert.co=ob.data.shape_keys.key_blocks[0].data[idx].co.copy()
                x,y,z=w@vert.co
                if y>.028:continue
                a=abs(x); dx=a-half
                dy=z-eye
                # Pálpebra superior e cílios acompanham o globo.
                falloff=math.exp(-(dx/.026)**4)
                mouth=bell((z-lip)/.019)*bell((a-.026)/.022)
                if key=='Piscar':
                    dz=-(dy+.003)*falloff*math.exp(-(dy/.019)**4)
                    delta=(0,-.0048*falloff*bell(dy/.017),dz*1.06)
                elif key=='Sorriso':
                    delta=(math.copysign(.005*mouth,x),.001*mouth,.009*mouth)
                elif key=='Duvida':
                    delta=(0,0,falloff*bell((dy-.027)/.014)*(.013 if x<0 else -.004))
                else:
                    r=bell((z-lip)/.02)*bell(x/.035)
                    delta=(-x*r*.31,-.007*r,0)
                vert.co+=back@Vector(delta)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(base/(nome+'.blend')),compress=True)
    exportar(nome)
