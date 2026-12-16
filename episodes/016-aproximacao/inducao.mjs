import * as T from 'three'
import { s, mix, filho, arte, materiais } from './palco.mjs'
import { silicio, pistas, integrado } from './estampas.mjs'
const { sin, cos, exp, pow } = Math
// A UV longitudinal vem do Blender. Pulsos alternados desenhados sobre o próprio cobre.
function fio(malha) {
  const m = (malha.material = malha.material.clone())
  const u = { corrente: { value: 0 }, rotacao: { value: 0 }, fonte: { value: 0 } }
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u)
    shader.vertexShader =
      'varying float percurso;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npercurso=uv.x;',
      )
    shader.fragmentShader =
      'varying float percurso; uniform float corrente,rotacao,fonte;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
     #include <emissivemap_fragment>
     float conectado=1.-smoothstep(fonte-.054,fonte+.014,percurso);
     float p=clamp(.5+.5*cos(6.2831853*(percurso*11.-rotacao)),.0001,1.);
     totalEmissiveRadiance += conectado*corrente*(vec3(1.34,.243,.024)+pow(p,6.)*vec3(3.65,1.81,.23)+pow(p,77.)*vec3(3.,2.8,2.));
   `,
      )
  }
  return (a, f, cauda = 1.1) => {
    u.corrente.value = a
    u.rotacao.value = f
    u.fonte.value = cauda
  }
}
function linhas(campo) {
  const u = {
    fase: { value: 0 },
    intensidade: { value: 0 },
    resposta: { value: 0 },
    limite: { value: 28 },
  }
  const m = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    blending: T.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    vertexShader: `
      uniform float fase,intensidade,resposta;
      varying float altura;
      varying float ar;
      void main(){
         vec3 q=position;
         altura=q.y*1000.+4.23;
         ar=atan(q.z,q.x);
         float efeito=cos(fase+altura*.007);
         q.y=(q.y+.00423)*(.935+.057*efeito+.12*resposta)-.00423;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }
    `,
    fragmentShader: `
      uniform float fase,intensidade,resposta,limite;
      varying float altura;
      varying float ar;
      void main(){
        float sobe=smoothstep(-29.,-.5,altura)*(1.-smoothstep(limite-10.,limite,abs(altura)));
        if(sobe<.006)discard;
        float amp=.53+.47*sin(fase+.23*sin(ar*3.)+altura*.007);
        float foco=pow(clamp(.5+.5*cos(fase-abs(altura)*.116+ar*.02),.0001,1.),9.);
        vec3 color=mix(vec3(.018,.63,1.38),vec3(.29,1.75,2.42),amp);
        color*=1.+foco*1.4;
        color+=vec3(.4,1.1,1.37)*resposta;
        gl_FragColor=vec4(color,sobe*intensidade*(.57+.42*amp));
      }
    `,
  })
  materiais(campo, (_, o) => {
    if (o.name === 'Pulso') {
      o.visible = false
      return
    }
    o.material = m
    o.castShadow = o.receiveShadow = false
  })
  return (f, a, resp) => {
    campo.visible = a > 0.002
    u.fase.value = (f - 740) * 0.212
    u.limite.value = 1 + 60 * s(736, 760, f)
    u.intensidade.value = a
    u.resposta.value = resp
  }
}
export function inducao(scene, palco, ver) {
  const { pos, cartao, miolo, face, campo, bar, cafe, acender, display } = palco
  const bobina = fio(filho(pos, 'Bobina'))
  const antena = fio(filho(cartao, 'Antena'))
  const diel = arte(cartao, 'Die', silicio(), 0.51, 0.251)
  const die = diel.material
  die.emissiveMap = die.map
  die.emissive.set(0xffffff)
  die.bumpMap = die.map
  die.bumpScale = 0.009
  const fluxo = linhas(campo)
  const ilumina = new T.PointLight(0xfd832c, 80, 20, 2)
  const neo = new T.PointLight(0x0bbcff, 560, 148, 2)
  const teste = new T.PointLight(0xff9222, 980, 78, 2)
  scene.add(ilumina, neo, teste)
  const raiz = filho(bar, 'Madeira')
  const tabu = raiz.material.color.clone()
  // Iluminação de recorte na cena aberta. A caneca e o tampo ficam em penumbra.
  const aderecos = []
  for (const obj of [cafe, bar, filho(pos, 'Teclado'), filho(pos, 'Gabinete')])
    materiais(obj, (m, o) => {
      if (o === raiz) return
      const mat = (o.material = m.clone())
      aderecos.push({
        mat,
        cor: mat.color.clone(),
        emissao: mat.emissiveIntensity,
        aspereza: mat.roughness,
      })
    })
  const cobre = filho(pos, 'Bobina')
  const contatos = filho(pos, 'ContatosLeitor')
  const pcb = arte(pos, 'Pistas', pistas(), 0.25, 0.315, true)
  pcb.material.bumpMap = pcb.material.map
  pcb.material.bumpScale = 0.028
  const silk = arte(pos, 'LeitorChip', integrado(), 0.3, 0.43, true)
  silk.castShadow = pcb.castShadow = false
  const nucleo = filho(cartao, 'Filme')
  const verniz = (nucleo.material = nucleo.material.clone())
  const faces = filho(cartao, 'Impressao')
  const top = faces.material
  const grau = top.color.clone()
  const xChip = -24.35,
    zChip = -0.45
  const estado = (f) => {
    const dentro = s(658, 698, f) * (1 - s(1032, 1060, f))
    const perto = s(736, 763, f) * (1 - s(1024, 1047, f))
    const brilho = s(847, 859, f) * (1 - s(1038, 1051, f))
    const dieOn = s(922, 932, f) * (1 - s(1030, 1040, f))
    const eco = (k, d = 2.1) => exp(-(((f - k) / d) ** 2))
    const msg = eco(948) + eco(958) + eco(977) + eco(987) + eco(1005) + eco(1015)
    const fade = 1 - 0.97 * s(828, 870, f) + 0.92 * s(965, 984, f)
    const corrente = s(703, 722, f) * (1 - s(1018, 1046, f))
    const altura = 26.4
    const flash = (f - 707) * 0.26
    raiz.material.color.copy(tabu).multiplyScalar(1 - 0.87 * dentro)
    for (const { mat, cor, emissao, aspereza } of aderecos) {
      mat.color.copy(cor).multiplyScalar(1 - 0.92 * dentro)
      if (aspereza != null) {
        mat.roughness = mix(aspereza, 0.85, dentro)
        mat.envMapIntensity = 1 - 0.91 * dentro
        mat.emissiveIntensity = emissao * (1 - 0.88 * dentro)
      }
    }
    const erguer = s(693, 718, f) * (1 - s(1023, 1037, f))
    cobre.position.y = contatos.position.y = 0.009 * erguer
    campo.position.y = 9 * erguer
    top.color.copy(grau).multiplyScalar(1 - 0.19 * dentro)
    bobina(
      corrente * (0.49 + 0.19 * sin(f * 0.212) + msg * 0.64),
      1.69 * sin(flash),
      s(701, 719, f) * 1.18,
    )
    antena(
      brilho * (0.9 + 0.31 * msg),
      1.62 * sin((f - 847) * 0.202) + s(860, 916, f) * 3,
      s(847, 902, f) * 1.16,
    )
    fluxo(f, perto * fade, msg)
    die.emissiveIntensity = dieOn * (1.08 + 0.21 * sin(f * 0.29) + msg * 2.75)
    verniz.color.set(0x0f2236)
    neo.visible = perto > 0.001
    neo.position.set(2, 18, 3)
    neo.intensity = perto * (267 + 215 * sin((f - 740) * 0.212) + msg * 339)
    teste.visible = corrente > 0.01
    teste.position.set(-34 * sin(f * 0.05), 5, 32 * cos(f * 0.05))
    teste.intensity = 120 * corrente
    ilumina.visible = dieOn > 0.001
    ilumina.position.set(xChip, altura + 2.94, zChip)
    ilumina.intensity = dieOn * (2.94 + 4 * msg)
    if (f >= 672 && f < 1054) {
      // A tampa levanta antes de deslizar, mantendo visor e LEDs solidários.
      const ab = s(673, 695, f) * (1 - s(1032, 1053, f)),
        fora = s(683, 708, f) * (1 - s(1023, 1043, f))
      display.position.set(0.198 * fora, 0.015 * ab, -0.019 * fora)
      display.rotation.z = -0.16 * fora
      display.visible = fora < 1
    }
    if (f >= 787 && f < 1056) {
      const entrada = s(787, 834, f)
      cartao.visible = true
      cartao.position.set(-8 * (1 - entrada), altura + (1 - entrada) * 194, -5 * (1 - entrada))
      cartao.rotation.y = 0.24 * (1 - entrada)
      // A impressão abre para o fundo. O módulo permanece ligado à antena.
      const ab = s(821, 842, f) * (1 - s(1037, 1055, f)),
        fora = s(834, 862, f) * (1 - s(1028, 1044, f))
      face.position.set(-0.162 * fora, 0.048 * ab, -0.157 * fora)
      face.rotation.x = 0.36 * fora
      face.visible = fora < 1
      miolo.visible = f >= 823 && f < 1053
      acender(0, 1)
    }
  }
  function filmar(f, id, u) {
    const e = s(0, 1, u)
    const raioX = s(658, 707, f) * (1 - s(1026, 1052, f))
    const foto = { raioX, raio: 131, ev: 0.89, bloom: 0.9 }
    switch (id) {
      case 'pergunta': {
        cartao.visible = true
        cartao.position.set(-4 + 7 * e, 79 - 26 * e, 5)
        cartao.rotation.set(0.52 * (1 - e) - 0.073 * e, -0.23 + 0.38 * e, 0.176 - 0.19 * e, 'YXZ')
        ver(
          [0, 72 - 29 * e, 7],
          105 + 14 * e,
          1.08 + 0.338 * e,
          -0.41 + 0.68 * e,
          0.034 - 0.068 * e,
          31 + 10 * e,
          57,
        )
        break
      }
      case 'origem': {
        ver(
          [0, 4, 14 - 12 * e],
          161 - 59 * e,
          0.906 - 0.475 * e,
          0.58 - 0.41 * e,
          -0.25 + 0.38 * e,
          39 + 7 * e,
          24,
          foto,
        )
        break
      }
      case 'cobre': {
        const v = s(-0.29, 1.38, u)
        ver(
          [-35 + 22 * v, 0.52 + 4.24 * e, 22 + 14 * e],
          28 + 36 * e,
          1.096 - 0.52 * e,
          -0.65 + 0.66 * v,
          0.29 - 0.4 * e,
          36,
          47,
          { ...foto, raio: 74, bloom: 0.72, ev: 0.95 },
        )
        break
      }
      case 'campo': {
        const abrir = 1 - pow(1 - u, 3)
        ver(
          [-14 * (1 - abrir), 4 + 12 * abrir, 33 * (1 - abrir)],
          65 + 108 * abrir,
          0.596 + 0.521 * e,
          -0.06 + 0.56 * u,
          -0.091 + 0.167 * e,
          43,
          16,
          { ...foto, bloom: 0.95 },
        )
        break
      }
      case 'antena': {
        const abrir = s(0, 0.31, u),
          p = s(0.4, 1, u)
        ver(
          [-9 * e - 15 * p, 17 + 9.4 * abrir, 0 - 8 * p],
          160 - 48 * abrir - 76 * p,
          1.07 - 0.77 * e + 0.46 * p,
          0.49 - 0.65 * e + 0.13 * p,
          0.086 - 0.237 * e,
          38,
          33,
          foto,
        )
        break
      }
      case 'chip': {
        ver(
          [xChip + 3.11 * (1 - e), 26.81, zChip - 1.87 * (1 - e)],
          17 - 7 * e,
          0.721 - 0.14 * e,
          -0.467 + 0.97 * u,
          -0.197 + 0.34 * e,
          34,
          41,
          { ...foto, raio: 33, ev: 0.84 },
        )
        break
      }
      case 'resposta': {
        const abertura = 1 - pow(1 - u, 3)
        ver(
          [-21 * (1 - abertura), 25 - 14 * abertura, 0],
          61 + 96 * abertura,
          0.77 + 0.51 * abertura,
          0.16 - 0.55 * e,
          0.147 - 0.247 * e,
          44,
          22,
          { ...foto, bloom: 0.93 },
        )
        break
      }
      case 'volta': {
        const a = s(0, 0.5, u)
        if (f >= 1056) {
          cartao.visible = true
          cartao.position.set(0, 26.4, 0)
        }
        cartao.rotation.set(-0.13 * a, 0.27 * a, -0.06 * a, 'YXZ')
        const l = s(1064, 1071, f)
        acender(l, 1)
        ver(
          [0, 19 + 6 * a, 6 - 5 * e],
          147 - 46 * a - 5 * e,
          1.08 - 0.54 * a,
          -0.41 + 0.26 * a + 0.28 * e,
          -0.154 + 0.12 * a + 0.1 * e,
          38,
          41,
          { ...foto, bloom: 0.91 },
        )
        break
      }
      case 'afastou': {
        const away = s(1121, 1154, f)
        cartao.visible = true
        cartao.position.set(4 * away, 26.4 + 42 * away, -23 * away)
        cartao.rotation.set(-0.13 + 0.675 * away, 0.27 - 0.18 * away, -0.06 + 0.098 * away, 'YXZ')
        acender(1 - s(1139, 1147, f), f < 1171 ? 1 : 2)
        ver(
          [2 * e, 25 + 18 * e, 1 - 9 * e],
          101 + 27 * away,
          0.54 + 0.46 * away,
          0.13 - 0.304 * e,
          0.066 - 0.16 * e,
          36,
          8,
          { ev: 0.86, raio: 172 },
        )
        break
      }
      default:
        throw Error(id)
    }
  }
  return { estado, filmar }
}
