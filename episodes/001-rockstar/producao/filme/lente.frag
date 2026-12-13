#version 300 es
precision highp float;
in vec2 uv;uniform sampler2D rgb;uniform highp sampler2D dep;uniform vec4 mood;uniform float focus;out vec4 col;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 float t=mood.x,id=mood.y;
 float noise=hash(gl_FragCoord.xy+floor(24.*t));
 vec2 q=uv-.5;
 float z=1.00015-texture(dep,uv).r;
 float blur=min(.009,abs(1.-focus*z/.012)*.008);
 vec3 c=texture(rgb,uv).rgb;
 vec3 bloom=vec3(0.);
 vec2 dir=vec2(noise-.5,fract(noise*4.7)-.5);
 float ao=0.;
 for(int i=0;i<5;i++){
  dir=mat2(-.74,.675,-.675,-.74)*dir;
  vec2 delta=dir*vec2(.5625,1.)*(.55+float(i)*.41);
  c+=texture(rgb,uv+delta*blur).rgb;
  bloom+=max(texture(rgb,uv+delta*.054).rgb-.46,vec3(0.));
  float f=(1.00015-texture(dep,uv+delta*.015).r-z)/z;
  ao+=smoothstep(.004,.034,f)*(1.-smoothstep(.06,.42,f));
 }
 c=c*(.166667-.015*ao)+bloom*.178;
 if(id==16.||id==22.||id==26.||id==31.||id==40.||id==52.){
   vec2 p=vec2(uv.x-.14*uv.y,uv.y)*vec2(370.,18.);p.y+=t*24.;
   float r=hash(floor(p));c+=vec3(.073,.15,.21)*max(0.,1.-abs(fract(p.x)-r)*5.)*step(.8,r)*sin(fract(p.y)*3.14159);
 }
 c*=1.12-.97*dot(q,q);
 c+=vec3(.003,.006,.014)+(noise-.5)*.033;
 if(id==11.)c*=smoothstep(35.,35.46,t);
 if(id==52.)c*=1.-smoothstep(297.6,299.9,t);
 col=vec4(c,1.);
}
