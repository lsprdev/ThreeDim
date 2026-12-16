// Reflexos de uma bancada de fotografia. O mapa fornece só luz, sem malhas de cenário.
import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
const { sin, cos, exp, pow, PI } = Math
function estudio() {
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = (i / w - 0.5) * 2 * PI,
        b = (j / h - 0.5) * PI
      const cx = cos(a) * cos(b),
        cy = sin(a) * cos(b),
        cz = sin(b)
      const faixa = (u, v, x, y, s, t) => exp(-pow((u - x) / s, 8) - pow((v - y) / t, 8))
      const a1 = faixa(cx, cy, -0.55, -0.16, 0.18, 0.67) * (cz > 0 ? 1 : 0)
      const b1 = faixa(cx, cy, 0.39, 0.29, 0.54, 0.087) * (cz > 0 ? 1 : 0)
      const f = faixa(cz, cy, 0.15, -0.21, 0.067, 0.65)
      const g = faixa(cx, cz, 0.22, 0.45, 0.12, 0.3) * (cy > 0 ? 1 : 0)
      const amb = 0.058 + 0.24 * Math.max(0, cz) + 0.28 * Math.max(0, -cx)
      const white = 4.8 * a1 + 3.6 * b1
      pixels.set(
        [
          amb + white + 2 * f + 5 * g,
          1.12 * amb + white + 7 * f + 4 * g,
          1.44 * amb + white + 14 * f + 1.7 * g,
          1,
        ],
        (j * w + i) * 4,
      )
    }
  const tex = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.needsUpdate = true
  return tex
}
export function luz(scene, cam, w, h) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.setSize(w, h, false)
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  console.log(
    T.REVISION,
    info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'GPU não identificada',
  )
  const tex = estudio()
  const gen = new T.PMREMGenerator(renderer)
  scene.environment = gen.fromEquirectangular(tex).texture
  scene.environmentIntensity = 0.63
  gen.dispose()
  tex.dispose()

  const key = new T.DirectionalLight(0xffdfbf, 1.7),
    rim = new T.DirectionalLight(0x60d8ff, 1.28),
    fill = new T.HemisphereLight(0xcbe2ff, 0x432f58, 0.54),
    pratica = new T.PointLight(0xff875a, 0, 720, 2)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.000046
  key.shadow.radius = 3.2
  key.shadow.intensity = 0.87
  scene.add(key, key.target, rim, fill, pratica)
  const hdr = new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    samples: 4,
    depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
  })
  const pass = (uniforms, fragmentShader) =>
    new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        transparent: false,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader,
      }),
    )
  const alvo = (escala) =>
    new T.WebGLRenderTarget(Math.ceil(w / escala), Math.ceil(h / escala), {
      type: T.HalfFloatType,
      depthBuffer: false,
    })
  const brilho = [alvo(2), alvo(4), alvo(8), alvo(16), alvo(32)]
  const b = { orig: { value: null }, dx: { value: new T.Vector2() }, inicio: { value: 0 } }
  const filtrar = pass(
    b,
    `
    varying vec2 v;
    uniform sampler2D orig;
    uniform vec2 dx;
    uniform float inicio;
    vec3 tap(vec2 p){
      vec3 a=texture2D(orig,p).rgb;
      if(any(isnan(a))||any(isinf(a)))return vec3(0.);
      a=clamp(a,0.,40.);
      float m=max(max(a.x,a.y),a.z);
      if(inicio>0.5) a*=smoothstep(.88,2.35,m);
      return a;
    }
    void main(){
      vec3 s=tap(v)*4.;
      s+=(tap(v+dx)+tap(v-dx)+tap(v+dx*vec2(1.,-1.))+tap(v+dx*vec2(-1.,1.)));
      s+=2.*(tap(v+dx*vec2(1.,0.))+tap(v-dx*vec2(1.,0.))+tap(v+dx*vec2(0.,1.))+tap(v-dx*vec2(0.,1.)));
      gl_FragColor=vec4(s*.0625,1.);
    }
  `,
  )
  const uniforms = {
    color: { value: hdr.texture },
    depthMap: { value: hdr.depthTexture },
    planes: { value: new T.Vector2() },
    foco: { value: 0 },
    iris: { value: 0 },
    time: { value: 0 },
    escala: { value: 1 },
    ev: { value: 1 },
    bloom: { value: 1 },
    ...Object.fromEntries(brilho.map((q, i) => ['b' + i, { value: q.texture }])),
  }
  const post = pass(
    uniforms,
    `
    varying vec2 v;
    uniform sampler2D color,depthMap,b0,b1,b2,b3,b4;
    uniform vec2 planes;
    uniform float foco,iris,time,escala,ev,bloom;
    float z(vec2 p){return planes.x*planes.y/(planes.y-texture2D(depthMap,p).x*(planes.y-planes.x));}
    vec3 curve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
    vec3 amostra(vec2 p){
       vec3 rgb=texture2D(color,p).rgb;
       if(any(isnan(rgb))||any(isinf(rgb)))return vec3(.006,.015,.02);
       return clamp(rgb,0.,48.);
    }
    void main(){
      const vec2 pix=vec2(1./1080.,1./1920.);
      vec3 base=amostra(v);
      float d=z(v);
      float blur=min(20.,max(0.,abs(1.-foco/d)-.027)*iris);
      float ao=0.;
      vec3 total=base;float den=1.;
      vec2 dir=vec2(0.,1.);
      for(int i=0;i<12;i++){
        dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
        vec2 u=dir*(.28+.061*float(i))*pix;
        float diff=(d-z(v+u*17.))/foco;
        ao+=smoothstep(.0009,.004,diff)*(1.-smoothstep(.016,.055,diff));
      }
      if(blur>.46){
        vec2 dir=vec2(0.,1.);
        for(int i=0;i<32;i++){
          dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
          vec2 uv=v+dir*sqrt((.75+float(i))/32.)*blur*pix;
          vec3 q=amostra(uv);
          float tap=d<=foco?1.:smoothstep(.75,.99,z(uv)/d);
          float peso=tap*(1.+min(1.9,dot(q,vec3(.55,.65,.45))));
          total+=peso*q;den+=peso;
        }
      }
      vec3 rgb=mix(base,total/den,smoothstep(.45,1.37,blur));
      rgb*=1.-.057*ao;
      vec3 glow=.123*texture2D(b0,v).rgb+.138*texture2D(b1,v).rgb+
        .151*texture2D(b2,v).rgb+.231*texture2D(b3,v).rgb+.293*texture2D(b4,v).rgb;
      rgb+=glow*bloom;
      vec2 st=(v-.5)*vec2(1.01,1.);
      rgb*=1.-(.93+.74*escala)*dot(st,st);
      rgb*=1.-.58*escala*smoothstep(.18,.84,(d-foco)/foco);
      rgb=curve(rgb*ev);
      rgb=pow(max(rgb,vec3(0.)),vec3(1.043,1.047,1.01));
      rgb+=vec3(.0026,.005,.009)*(1.-rgb);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(hash(gl_FragCoord.xy+fract(time*.71)*105.)-.5)*.021;
    }
  `,
  )
  return (
    t,
    {
      foco,
      iris = 25,
      alvo,
      raio = 165,
      ev = 0.8,
      bloom = 0.78,
      estacao = false,
      raioX = 0,
      loja = true,
    },
  ) => {
    const q = key.shadow.camera
    cameraLuz(q, raio)
    key.target.position.copy(alvo)
    key.position.copy(alvo).add(new T.Vector3(-1.44, 2.3, 0.65).multiplyScalar(raio))
    key.shadow.normalBias = raio * 0.00049
    key.intensity = (estacao ? 0.94 : 1.75) * (1 - 0.45 * raioX)
    key.color.set(estacao ? 0xffedd7 : 0xffdbad)
    rim.position.set(0.42, 1.01, -1.35)
    rim.intensity = (estacao ? 1.2 : 1.47) * (1 - 0.46 * raioX)
    pratica.position.set(145, 97, -55)
    pratica.intensity = loja ? 13400 * (1 - 0.83 * raioX) : 0
    scene.environmentRotation.y = 0.55 + 0.28 * sin(0.53 * t) + 0.035 * t
    scene.environmentIntensity = (estacao ? 0.28 : 0.47) * (1 - 0.17 * raioX)
    uniforms.planes.value.set(cam.near, cam.far)
    uniforms.foco.value = foco
    uniforms.iris.value = iris
    uniforms.time.value = t
    uniforms.escala.value = raioX
    uniforms.ev.value = ev
    uniforms.bloom.value = bloom
    renderer.setRenderTarget(hdr)
    renderer.render(scene, cam)
    if (window.verificarHDR) {
      const a = new Uint16Array(w * h * 4)
      renderer.readRenderTargetPixels(hdr, 0, 0, w, h, a)
      let invalidos = 0,
        imax = 0,
        x = 0,
        y = 0
      for (let i = 0; i < a.length; i++)
        if ((a[i] & 0x7c00) === 0x7c00) {
          invalidos++
          x = (i >> 2) % w
          y = h - 1 - Math.floor((i >> 2) / w)
        } else imax = Math.max(imax, a[i] & 0x7fff)
      if (invalidos !== 0)
        throw Error('Canal HDR inválido no quadro ' + Math.round(t * 30) + ' em ' + x + ',' + y)
      if (imax < 0x2300) throw Error('Cena sem luz no quadro ' + Math.round(t * 30))
    }
    let anterior = hdr
    for (const q of brilho) {
      b.orig.value = anterior.texture
      b.dx.value.set(1.16 / anterior.width, 1.16 / anterior.height)
      b.inicio.value = anterior === hdr ? 1 : 0
      renderer.setRenderTarget(q)
      filtrar.render(renderer)
      anterior = q
    }
    renderer.setRenderTarget(null)
    post.render(renderer)
    return renderer.domElement
  }
}
function cameraLuz(cam, r) {
  Object.assign(cam, { left: -r, right: r, top: r, bottom: -r, near: 0.1 * r, far: 6 * r })
  cam.updateProjectionMatrix()
}
