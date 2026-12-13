import * as T from 'three'

export type Treatment = {
  contact: boolean
  occlusion: boolean
  bloom: boolean
  focus: boolean
  grade: boolean
  shafts: boolean
  temporal: boolean
  shutter: number
}
export const documentary: Treatment = {
  contact: true,
  occlusion: true,
  bloom: true,
  focus: true,
  grade: true,
  shafts: true,
  temporal: true,
  shutter: 0.45,
}

// Duas amostras dentro do mesmo quadro. Nenhum histórico sobrevive a um corte ou salto na timeline.
export function exposure(frame: number, first: number, last: number, look: Treatment) {
  const delta = look.shutter * 0.5
  return look.temporal || delta > 0
    ? [Math.max(first, frame - delta), Math.min(last, frame + delta)]
    : [frame]
}
export function lens(renderer: T.WebGLRenderer, w: number, h: number) {
  const targets = [0, 1].map(
    () =>
      new T.WebGLRenderTarget(w, h, {
        type: T.HalfFloatType,
        depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
      }),
  )
  const u = {
    plate: { value: targets[0].texture },
    other: { value: targets[1].texture },
    depth: { value: targets[0].depthTexture },
    pixel: { value: new T.Vector2(1 / w, 1 / h) },
    clip: { value: new T.Vector2() },
    focus: { value: 1 },
    iris: { value: 0 },
    options: { value: new T.Vector4() },
    rays: { value: 0 },
    origin: { value: new T.Vector3() },
    inverseRay: { value: new T.Matrix4() },
    lightDir: { value: new T.Vector3() },
    sun: { value: new T.Vector2() },
  }
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
      uniform sampler2D plate,other,depth;
      uniform vec2 pixel,clip,sun;
      uniform float focus,iris,rays;
      uniform vec4 options;
      uniform vec3 origin, lightDir;
      uniform mat4 inverseRay;
      varying vec2 st;
      float meters(vec2 p){
        float d=texture2D(depth,p).x;
        return (clip.x*clip.y)/(clip.y-d*(clip.y-clip.x));
      }
      vec3 sampleLight(vec2 p){
        vec3 a=texture2D(plate,p).rgb;
        if(options.w>.5)a=mix(a,texture2D(other,p).rgb,.5);
        return a;
      }
      void main(){
        float z=meters(st);
        float blur=min(.014,iris*abs(1.-focus/z));
        float ao=0.;
        vec3 col=sampleLight(st), glow=vec3(0.);
        for(int i=0;i<12;i++){
          float x=float(i)+.5;
          vec2 d=vec2(cos(x*2.4),sin(x*2.4))*sqrt(x/12.)*pixel/pixel.x;
          if(blur>.00065)col+=sampleLight(st+d*blur);
          if(options.x>.5){
            float dz=1.-meters(st+d*.019)/z;
            ao+=smoothstep(.004,.03,dz)*(1.-smoothstep(.035,.135,dz));
          }
          if(options.y>.5)glow+=min(vec3(3.),max(vec3(0.),sampleLight(st+d*.032)-.66));
        }
        if(blur>.00065)col/=13.;
        col*=1.-ao*.045;
        col+=glow*.019;
        if(rays>0.){
          // Integra a dispersão em uma camada de névoa sobre o mar até a primeira superfície.
          vec4 back=inverseRay*vec4(st*2.-1.,1.,1.);
          vec3 ray=back.xyz/back.w-origin;
          float stepSize=min(length(ray)*z/clip.y,85.)/18.;
          vec3 dir=normalize(ray);
          float facing=pow(max(0.,dot(dir,lightDir)),6.);
          float through=0.;
          for(int i=0;i<18;i++){
            float distanceToEye=(float(i)+.5)*stepSize;
            vec3 p=origin+distanceToEye*dir;
            float density=.0032*exp(-max(p.y,0.)*.085);
            float transmission=exp(-.017*distanceToEye);
            float lit=smoothstep(70.,170.,meters(mix(st,sun,float(i)/27.)));
            through+=density*stepSize*transmission*lit;
          }
          col+=vec3(1.,.82,.61)*through*(.2+.83*facing);
        }
        if(options.z>.5){
          float lum=dot(col,vec3(.2126,.7152,.0722));
          col=mix(vec3(lum),col,1.07);
          col=col*vec3(1.02,1.015,.977)+vec3(.001,.005,.009)*exp(-lum*6.);
          col*=1.-.53*dot(st-.5,st-.5);
        }
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  quad.frustumCulled = false
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  return {
    sample(scene: T.Scene, camera: T.PerspectiveCamera, i: number, look: Treatment) {
      if (look.temporal) {
        const m = camera.projectionMatrix.elements
        m[8] += (i ? -0.5 : 0.5) / w
        m[9] += (i ? 0.5 : -0.5) / h
      }
      scene.traverse(node => {
        if (node.userData.contactShade) node.visible = look.contact
      })
      renderer.setRenderTarget(targets[i])
      renderer.render(scene, camera)
      camera.updateProjectionMatrix()
    },
    finish(camera: T.PerspectiveCamera, look: Treatment, iris: number, sun?: T.Vector3) {
      renderer.setRenderTarget(null)
      u.clip.value.set(camera.near, camera.far)
      u.focus.value = camera.focus
      u.iris.value = look.focus ? iris : 0
      u.options.value.set(+look.occlusion, +look.bloom, +look.grade, +(look.temporal || look.shutter > 0))
      u.rays.value = 0
      if (sun && camera.getWorldDirection(new T.Vector3()).dot(sun) > 0.6) {
        const p = sun.clone().multiplyScalar(200).add(camera.position).project(camera)
        u.sun.value.set(0.5 + 0.5 * p.x, 0.5 + 0.5 * p.y)
        u.rays.value = +look.shafts
        u.origin.value.copy(camera.position)
        u.lightDir.value.copy(sun)
        u.inverseRay.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
      }
      renderer.render(quad, ortho)
    },
    dispose() {
      targets.forEach(r => r.dispose())
      quad.material.dispose()
      quad.geometry.dispose()
    },
  }
}
