// A superfície vem do GLB. Cada fragmento calcula a interseção do raio com o mar.
export const vertice=`
varying vec3 raio;
void main(){
  vec2 uv=position.xz;
  gl_Position=vec4(uv,0.99999,1.);
  vec2 d=uv+projectionMatrix[2].xy;
  raio=vec3(d.x/projectionMatrix[0][0],d.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
}`
export const fragmento=`
varying vec3 raio;
uniform float tempo;
uniform float claridade;
uniform float ignicao;
uniform float lancamento;
float h(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float campo(vec2 p){
  vec2 a=floor(p),b=fract(p);
  b=b*b*(3.0-2.0*b);
  return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+vec2(1,1)),b.x),b.y);
}
float nuvem(vec2 p){
  float a=0.,s=.57;
  for(int j=0;j<5;j++){
    a+=s*campo(p);
    s*=.49;
    p=mat2(1.62,1.33,-1.33,1.62)*p;
  }
  return a;
}
float mar(vec2 p,float t,float detalhe){
  p*=.39;
  float a=0.,peso=.61;
  for(int j=0;j<4;j++){
    vec2 q=vec2(p.x*.73,p.y*1.26);
    float v=campo(q+vec2(t*.74,-t*.68));
    a+=peso*abs(v*.98+campo(q-t*.86)*.71-.71);
    peso*=.43*detalhe;
    p=mat2(1.92,-1.19,1.19,1.92)*p;
    t*=1.21;
  }
  return a;
}
void main(){
  vec3 d=normalize(raio);
  float t=tempo*.42;
  vec3 sol=normalize(vec3(.68,.245,-.9));
  float ds=max(0.,dot(d,sol));
  vec3 cor;
  vec3 luz=vec3(1.,.81,.62);
  vec3 hor=mix(vec3(.54,.72,.81),vec3(.96,.69,.47),pow(ds,7.));
  if(d.y>=-.0018){
    vec2 q=d.xz/(d.y+.145)*vec2(1.,2.3)+t*.035;
    float pct=1.-exp(-max(.0,d.y)*4.6);
    cor=mix(hor,vec3(.074,.185,.28),pct);
    float cloud=nuvem(q);
    float mask=smoothstep(.49,.84,cloud)*smoothstep(.0,.17,d.y);
    cor=mix(cor,vec3(.75,.80,.82),mask*.42);
    cor+=vec3(.40,.27,.13)*pow(ds,46.)+luz*pow(ds,515.)*.48+vec3(.65)*smoothstep(.9996,.9999,ds);
    cor+=luz*.13*exp(-abs(d.y)*62.);
  }else{
    float dist=-cameraPosition.y/d.y;
    vec3 p=cameraPosition+dist*d;
    vec2 q=p.xz;
    float det=1.-smoothstep(110.,580.,dist)*.71;
    float epsilon=.029+min(dist,810.)*.00072;
    float e=mar(q,t,det);
    vec2 a=vec2(epsilon,0.);
    vec2 delta=(vec2(mar(q+a,t,det),mar(q+a.yx,t,det))-e)/epsilon;
    vec3 n=normalize(vec3(-.40*delta.x,1.,-.45*delta.y));
    vec3 l=reflect(d,n);
    float fr=pow(1.-max(0.,dot(n,-d)),3.5);
    float esp=max(0.,dot(l,sol));
    vec3 profunda=vec3(.03,.134,.187);
    float onda=nuvem(p.xz*.041+t*.092);
    cor=mix(profunda,vec3(.106,.331,.40),onda*(.4+.6*e));
    cor+=vec3(.033,.054,.059)*dot(n,sol);
    cor=mix(cor,hor,clamp(fr*.90,0.,1.));
    cor+=luz*min(1.1,2.6*pow(esp,282.)+pow(esp,42.)*.19);
    // Linha de espuma costeando o casco e sombra para o lado oposto ao sol.
    vec2 casco=vec2(clamp(q.x,-77.,56.),0.);
    float margem=length(q-casco)-19.4;
    float lado=1.-smoothstep(.0,8.,margem);
    float sombra=1.-smoothstep(0.,9.,length(q-casco+vec2(4.,-3.))-18.2);
    cor*=1.-.55*sombra;
    cor=mix(cor,vec3(.37,.122,.07),.30*lado*smoothstep(.11,.68,e));
    float espuma=smoothstep(.24,.61,e+.22*onda)*exp(-abs(margem-1.28)*.51);
    cor+=vec3(.57,.75,.81)*espuma*1.16;
    vec3 r=vec3(-47.,10.+lancamento,0.)-p;
    cor+=vec3(1.,.50,.11)*ignicao*(.45+e*.85)*(pow(max(.0,dot(normalize(r),l)),20.)+exp(-dot(r.xz,r.xz)*.00088)*.61);
    cor=mix(cor,hor,1.-exp(-.00011*dist));
    cor=mix(cor,hor+.08,1.-smoothstep(.0018,.023,-d.y));
  }
  gl_FragColor=vec4(cor*claridade,1.);
}`
