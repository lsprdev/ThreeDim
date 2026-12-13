import * as T from 'three'
import type { Look } from '../../engine/lighting/atmosphere.ts'

// Altura analítica em metros. O casco e os vértices do mar amostram as mesmas ondas.
const waves = [
  [0.31, 0.28, 0.38, 1.22],
  [0.19, -0.54, 0.29, 1.8],
  [0.087, 0.83, 0.66, 2.1],
  [0.048, -0.69, 1.72, 2.84],
]
export function waterLevel(x: number, z: number, t: number) {
  return waves.reduce((y, [amp, a, b, speed]) => y + amp * Math.sin(x * a + z * b + t * speed), 0)
}
const noise = `
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise2(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float cloud(vec2 p){
    mat2 m=mat2(1.65,1.29,-1.29,1.65);
    return noise2(p)*.52+noise2(m*p)*.27+noise2(m*m*p)*.14+noise2(m*m*m*p)*.07;
  }
  uniform float clock;
  uniform vec3 sun, horizon, zenith, shine;
  uniform float haze;
  varying vec3 world;
`
const output = `
  gl_FragColor=vec4(max(col,vec3(0.)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`
export function sea(scene: T.Scene) {
  const u = {
    clock: { value: 0 },
    waves: { value: waves.map(w => new T.Vector4(...w)) },
    sun: { value: new T.Vector3(-0.46, 0.18, -0.89).normalize() },
    zenith: { value: new T.Color() },
    horizon: { value: new T.Color() },
    shine: { value: new T.Color() },
    haze: { value: 0.01 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(360, 36, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: u,
      vertexShader: `varying vec3 world; void main(){world=position;gl_Position=projectionMatrix*viewMatrix*vec4(world+cameraPosition,1.);}`,
      fragmentShader:
        noise +
        `
      void main(){
        vec3 d=normalize(world);
        float h=max(d.y,.001);
        float dist=length(sun-d);
        vec2 uv=d.xz/(.08+h)*vec2(1.7,2.3)+vec2(clock*.032,0.);
        float c=cloud(uv+cloud(uv*.6)*1.9);
        float vapor=smoothstep(.23,.74,c)*smoothstep(.0,.24,h);
        vec3 col=mix(horizon,zenith,1.-exp(-4.1*h));
        col=mix(col,zenith*(.34+.55*c),vapor*.9);
        col+=shine*(.44*exp(-dist*3.8)+.84*exp(-dist*11.))*(1.-.88*vapor);
        col+=shine*4.*(1.-smoothstep(.032,.035,dist))*(1.-vapor);
        col=mix(horizon,col,smoothstep(-.025,.055,d.y)*(1.-clamp(haze*8.-h*.58,0.,.76)));
        ` +
        output +
        `}`,
    }),
  )
  sky.renderOrder = -2
  sky.frustumCulled = false
  const sheet = new T.PlaneGeometry(2, 2, 280, 280)
  const ocean = new T.Mesh(
    sheet,
    new T.ShaderMaterial({
      uniforms: u,
      side: T.DoubleSide,
      vertexShader: `
      varying vec3 world,gradient; uniform vec4 waves[4];uniform float clock;
      void main(){
        vec2 p=position.xy*(45.+220.*pow(abs(position.xy),vec2(4.)));
        float y=0.;vec2 slope=vec2(0.);
        for(int i=0;i<4;i++){
          vec4 w=waves[i]; float a=dot(p,w.yz)+clock*w.w;
          y+=w.x*sin(a); slope+=w.x*cos(a)*w.yz;
        }
        world=vec3(p.x,y,p.y);
        gradient=vec3(-slope.x,1.,-slope.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
      fragmentShader:
        noise +
        `
      varying vec3 gradient;
      void main(){
        vec3 look=cameraPosition-world;
        float dist=length(look);
        vec3 v=look/dist;
        vec2 p=world.xz+vec2(clock*.35,clock*.27);
        float t=clock*.42;
        vec2 small=vec2(cloud(p*vec2(2.,4.2)+t),cloud(p.yx*vec2(3.,1.9)-t))-.5;
        vec3 n=normalize(gradient+vec3(small.x,0.,small.y)*.52);
        vec3 r=reflect(-v,n);
        float fres=pow(1.-max(0.,dot(v,n)),4.);
        float g=max(0.,dot(sun,r));
        vec3 col=mix(vec3(.003,.016,.025),vec3(.012,.114,.128),.45+world.y*.58);
        col=mix(col,mix(horizon,zenith,clamp(r.y*2.,0.,1.)),.13+.63*fres);
        col+=(pow(g,180.)*1.5+pow(g,12.)*.17)*shine;
        float foam=smoothstep(.42,.74,world.y+small.x*.57+small.y*.23);
        float hull=length(vec2(world.x*.245,world.z));
        foam+=.5*(1.-smoothstep(3.,4.8,hull))*smoothstep(.05,.26,small.y+small.x+.13);
        col+=foam*vec3(.19,.28,.32);
        col*=mix(.27,1.,smoothstep(2.,6.,hull));
        col=mix(col,horizon,1.-exp(-pow(dist*haze,1.75)));
        ` +
        output +
        `}`,
    }),
  )
  ocean.frustumCulled = false
  scene.add(sky, ocean)
  function style({ time, weather }: Look) {
    const dusk = time === 'dusk',
      day = time === 'day'
    u.horizon.value.set(dusk ? '#eda778' : day ? '#badbe6' : '#6993ad')
    u.zenith.value.set(dusk ? '#25334c' : day ? '#29659a' : '#071224')
    u.shine.value
      .set(dusk ? '#ffac65' : day ? '#fff1d0' : '#afe7ff')
      .multiplyScalar(dusk ? 2.7 : day ? 2 : 0.95)
    u.sun.value.set(-0.46, day ? 0.55 : dusk ? 0.135 : 0.26, -0.89)
    u.sun.value.normalize()
    u.haze.value = weather === 'mist' ? 0.016 : weather === 'rain' ? 0.012 : 0.006
  }
  return {
    style,
    animate(t: number) {
      u.clock.value = t
    },
  }
}
