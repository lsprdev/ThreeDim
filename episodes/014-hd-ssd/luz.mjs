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
  console.log(T.REVISION, info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'GPU não identificada')
  const tex = estudio()
  const gen = new T.PMREMGenerator(renderer)
  scene.environment = gen.fromEquirectangular(tex).texture
  scene.environmentIntensity = 0.87
  gen.dispose()
  tex.dispose()
  const key = new T.DirectionalLight(0xfff1d9, 2.05),
    rim = new T.DirectionalLight(0x73cbff, 2.32),
    fill = new T.HemisphereLight(0xd5e5ff, 0x6c5b7c, 0.59)
  key.position.set(-45, -87, 104)
  rim.position.set(50, 74, 31)
  fill.position.set(0, 0, 1)
  scene.add(key, rim, fill)
  const hdr = new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    samples: 4,
    depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
  })
  const uniforms = {
    color: { value: hdr.texture },
    depthMap: { value: hdr.depthTexture },
    size: { value: new T.Vector2(w, h) },
    planes: { value: new T.Vector2() },
    foco: { value: 0 },
    iris: { value: 0 },
  }
  const post = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: false,
      vertexShader: 'varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
    varying vec2 v;
    uniform sampler2D color,depthMap;
    uniform vec2 size,planes;
    uniform float foco,iris;
    float z(vec2 p){return planes.x*planes.y/(planes.y-texture2D(depthMap,p).x*(planes.y-planes.x));}
    vec3 curve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){
      vec4 base=texture2D(color,v);
      if(base.a<.01){gl_FragColor=vec4(0.);return;}
      float d=z(v);
      float blur=min(6.,max(0.,abs((d-foco)/foco)-.035)*iris);
      float ao=0.;
      vec3 total=base.rgb;float den=1.;
      vec2 dir=vec2(0.,1.);
      for(int i=0;i<12;i++){
        dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
        vec2 u=dir*(.28+.061*float(i))/1080.;
        float diff=(d-z(v+u*vec2(14.,7.875)))/foco;
        ao+=smoothstep(.0006,.004,diff)*(1.-smoothstep(.016,.055,diff));
        vec2 p=v+u*blur*vec2(1.,.5625);
        vec4 q=texture2D(color,p);
        total+=q.rgb;den+=q.a;
      }
      vec3 rgb=total/den;
      rgb=mix(base.rgb/max(.08,base.a),rgb,smoothstep(.24,1.3,blur));
      rgb*=1.-.061*ao;
      rgb=curve(rgb*.87);
      rgb*=1.-.15*dot(v-.5,v-.5);
      gl_FragColor=vec4(rgb,base.a);
      #include <colorspace_fragment>
      gl_FragColor.rgb*=gl_FragColor.a;
    }
  `,
    }),
  )
  return (t, distance, df = 8, historico = false) => {
    scene.environmentRotation.z = 0.52 + 0.38 * sin(0.35 * t) + 0.073 * t
    key.position.x = -61 + 26 * sin(0.95 * t)
    rim.color.set(historico ? 0xffab59 : 0x79ceff)
    uniforms.planes.value.set(cam.near, cam.far)
    uniforms.foco.value = distance
    uniforms.iris.value = df
    renderer.setRenderTarget(hdr)
    renderer.setClearColor(0, 0)
    renderer.render(scene, cam)
    renderer.setRenderTarget(null)
    post.render(renderer)
    return renderer.domElement
  }
}
export function reflexo(m) {
  // Microestrias concêntricas e reflexão anisotrópica da mídia magnética.
  const u = { value: 0 }
  m.onBeforeCompile = (s) => {
    s.uniforms.giro = u
    s.vertexShader =
      'varying vec2 raio;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nraio=position.xz*1000.;')
    s.fragmentShader =
      'varying vec2 raio;uniform float giro;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec2 rv=normalize(raio);float r=length(raio);
   float k=dot(rv,vec2(cos(giro),sin(giro)));
   float tira=pow(abs(k),18.);
   float fio=pow(abs(k),145.);
   float estria=sin(r*157.)*.016+sin(r*39.)*.026+sin(r*68.)*.016;
   outgoingLight=(.62+estria)*outgoingLight/(1.+.68*outgoingLight);
   outgoingLight+=vec3(.32,.48,.64)*tira+vec3(1.,.87,.57)*fio;
   #include <opaque_fragment>`,
      )
  }
  return u
}
