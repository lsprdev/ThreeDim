#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D rgb;
uniform highp sampler2D dep;
uniform vec4 mood;
uniform float focus;
out vec4 col;
float depth(vec2 pos){return .012/(1.000858-texture(dep,pos).r);}
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 float grain=hash(gl_FragCoord.xy);
 vec2 q=(uv-.5)*vec2(mood.z/mood.w,1.);
 float d=depth(uv);
 vec3 base=texture(rgb,uv).rgb;
 if(d>13.9)base=mix(vec3(.091,.099,.119),vec3(.237,.26,.31),exp(-3.8*dot(q,q)));
 float ao=0.;
 vec2 dir=vec2(cos(grain*6.28),sin(grain*6.28));
 for(int i=0;i<12;i++){
   dir=mat2(-.7374,-.6755,.6755,-.7374)*dir;
   vec2 off=dir*vec2(mood.w/mood.z,1.)*(float(i)+.6)/12.;
   float delta=(d-depth(uv+off*.034))/d;
   ao+=smoothstep(.002,.019,delta)*(1.-smoothstep(.022,.17,delta));
 }
 col=vec4(base*(1.-.051*ao)+(grain-.5)*.012+vec3(focus*0.000001),1.);
}
