#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D rgb;
uniform highp sampler2D dep;
uniform vec4 mood;
uniform float focus;
out vec4 col;
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float depth(vec2 u){return .012/(1.00015-texture(dep,u).r*.999999);}
void main(){
 float t=mood.x,id=mood.y;
 vec2 px=1./mood.zw;
 vec2 p=uv-.5;
 float d=depth(uv);
 float grain=hash(gl_FragCoord.xy+floor(t*24.));
 float blur=min(12.,abs(1.-focus/d)*(id==6.||id==5.?15.:id==7.?9.:4.));
 vec3 c=texture(rgb,uv).rgb;
 vec3 bloom=vec3(0.);
 float ao=0.;
 vec2 dir=vec2(cos(6.28*grain),sin(6.28*grain));
 vec2 unit=vec2(px.x/px.y,1.);
 for(int i=0;i<12;i++){
   float f=(float(i)+.5)/12.;
   dir=mat2(-.7374,-.6755,.6755,-.7374)*dir;
   vec2 off=dir*unit*sqrt(f);
   vec3 a=texture(rgb,uv+off*(blur*.00105)).rgb;
   vec3 b=texture(rgb,uv+off*(f*.046)).rgb;
   bloom+=max(vec3(0.),b-.48);
   c+=a;
   float delta=(d-depth(uv+off*.019))/d;
   ao+=smoothstep(.005,.045,delta)*(1.-smoothstep(.047,.26,delta));
 }
 c=c/13.*(1.-.053*ao)+bloom*.102;
 if(id<=2.&&t<6.56){
  for(int i=0;i<3;i++){
   float a=float(i);
   vec2 q=vec2(uv.x-.098*uv.y,uv.y)*vec2(225.-a*64.,16.-a*5.);
   q.y+=t*(26.+a*5.)+hash(vec2(floor(q.x),a))*4.;
   vec2 f=fract(q);
   float r=hash(floor(q));
   float rain=max(0.,1.-abs(f.x-r)*6.)*sin(3.14159*f.y)*step(.76,r);
   c+=vec3(.43,.68,1.)*rain*(.16-.023*a)*(1.-smoothstep(6.,6.56,t));
  }
 }
 c*=1.09-.83*dot(p,p);
 c=pow(max(c,vec3(0.)),vec3(1.06,1.055,1.04));
 c+=vec3(.005,.013,.023)+(grain-.5)*.036;
 c*=smoothstep(0.,.41,t)*(1.-smoothstep(33.12,33.32,t));
 col=vec4(c,1.);
}
