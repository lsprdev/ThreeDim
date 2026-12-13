#version 300 es
precision highp float;
in vec3 P,N,U; flat in vec4 M;
uniform vec3 eye;
uniform vec4 mood;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 ice=vec3(.32,.66,1.),hot=vec3(1.,.114,.042);
vec3 display(vec2 st,float kind,float time){
 vec2 uv=st*vec2(.5,-.5)+.5;
 float line=floor(uv.y*32.);
 vec3 result=vec3(.025,.061,.125);
 vec3 blue=vec3(.24,.66,.94);
 if(kind==23.){
  vec2 p=uv*vec2(10.,9.),f=fract(p);
  float rnd=hash(floor(p));
  if(f.x<.04||f.y<.07||rnd>clamp((time-91.)*.3,.08,1.)) return vec3(.03,.04,.08);
  result=mix(blue,vec3(1.,.195,.107),step(.69,rnd))*(.72+.3*f.y);
  if(f.y>.44+hash(vec2(floor(f.x*9.+time*.4),rnd))*.3)result*=.14;
  if(f.y>.84&&f.y<.89&&f.x<.36)result+=.42;
 }else if(kind==24.){
  result=vec3(.03,.08,.17)+blue*uv.y*.16;
  if(uv.y<.121)result=blue*.4;
  if(uv.x<.174)result*=.49;
  if(uv.y>.16&&uv.y<.93&&uv.x>.209){
   if(fract(uv.y*6.)<.87)result+=vec3(.041,.086,.104);
   if(uv.x<.29&&fract(uv.y*6.)<.55)result=vec3(.68,.17,.11);
   if(uv.x>.326&&uv.x<.55+.32*hash(vec2(line,8.))&&fract(uv.y*32.)<.4)result+=vec3(.37,.52,.56);
  }
 }else if(kind==25.){
  vec2 p=uv-.5;
  result=vec3(.053,.115,.175);
  if(fract(uv.y*17.)<.04||fract(uv.x*28.)<.04)result+=vec3(.07,.14,.21);
  vec2 q=mat2(cos(time*.31),sin(time*.31),-sin(time*.31),cos(time*.31))*vec2(p.x*1.7,p.y);
  if(abs(length(q)-.25)<.01||abs(length(q)-.32)<.004)result+=blue;
  if(abs(q.x)<.009&&q.y<0.&&q.y>-.3)result+=hot;
  if(uv.x<.2||uv.x>.88||uv.y>.86){
   result=vec3(.043,.068,.11);
   if(fract(uv.y*40.)<.39&&fract(uv.x*9.)<.72) result+=blue*(.18+.61*hash(vec2(line,9.)));
  }
 }else if(kind==26.){
  result=vec3(.26,.135,.35)+vec3(.66,.24,.16)*uv.y;
  if(length((uv-vec2(.62,.52))*vec2(1.77,1.))<.19)result=vec3(1.,.67,.35);
  if(uv.y>.42+.28*hash(vec2(floor((uv.x+.008*time)*34.),1.)))result=vec3(.043,.061,.15)+.45*ice*step(.85,hash(floor(uv*vec2(130.,47.))));
  if(uv.y>.74)result=vec3(.071,.19,.33)*(.66+.47*hash(floor(uv*vec2(31.,106.)+time)));
 }else{
  if(uv.y<.082)result+=vec3(.045,.15,.212);
  if(uv.y>.12&&uv.y<.94&&uv.x>.05+.13*hash(vec2(line,10.))&&uv.x<.37+.58*hash(vec2(line,0.))&&fract(uv.y*32.)<.44)
    result+=mix(blue,hot,step(.85,hash(vec2(line,78.))))*(.39+.52*hash(vec2(line,floor(uv.x*28.))));
 }
 return result*(.953+.044*sin(uv.y*530.))*(.98+.02*sin(time*29.));
}
void main(){
 float t=mood.x,id=mood.y,k=M.a;
 vec3 n=normalize(N),v=normalize(eye-P),base=M.rgb;
 if(dot(n,v)<0.)n=-n;
 float dist=length(eye-P);
 vec2 uv=abs(n.y)>.68?P.xz:(abs(n.x)>.67?P.zy:P.xy);
 bool office=id<18.||id==24.||id==42.;
 bool warm=id==43.||id==44.||id==47.||id==49.;
 bool police=id==40.||id==41.||id==31.;
 bool hall=id==32.||id==33.||id==45.||id==46.;
 bool hotel=(id>=34.&&id<=39.)||id>=51.;
 float flash=police?pow(max(0.,cos(t*7.4)),4.)+.61*pow(max(0.,sin(t*14.8)),8.):0.;
 vec3 key=warm?vec3(1.,.66,.41):vec3(.46,.73,1.);
 vec3 side=warm?vec3(.27,.49,.72):vec3(1.,.22,.077);
 vec3 ambient=vec3(.089,.122,.192);
 vec3 d=normalize(vec3(-.62,.91,.24)),e=normalize(vec3(.84,.44,-.59));
 if(office){key=vec3(.33,.68,1.);side=vec3(.95,.44,.195);d=normalize(vec3(-.7,.65,.1));}
 if(hall){key=id==46.?vec3(1.,.72,.48):vec3(.35,.69,.86);side=id==45.?vec3(.39,.77,.87):vec3(.92,.25,.119);}
 if(hotel){d=normalize(vec3(.87,.54,.25));key=vec3(.35,.56,1.);side=vec3(1.,.14,.034);e=normalize(vec3(-.61,.22,-.78));}
 if(police){key=ice*(.55+1.9*flash);side=hot*(.33+.56*max(0.,sin(8.*t)));}
 float roughness=k==1.?.35:.75;
 float grain=hash(floor(uv*780.));
 if(k==2.||k==13.)base*=.84+.25*grain;
 if(k==4.)base*=.78+.14*grain+.061*sin(uv.y*266.+sin(uv.x*7.)+1.4*sin(uv.x*2.44+uv.y*24.));
 if(k==6.){
  vec2 a=uv*vec2(4.6,13.2);a.x+=.5*mod(floor(a.y),2.);
  base*=.65+.26*hash(floor(a))+.13*grain;
  if(fract(a.x)<.035||fract(a.y)<.087)base*=.47;
 }
 float up=sat(n.y*.5+.5),edge=pow(1.-sat(dot(n,v)),3.);
 float direct=sat(dot(n,d)),rim=sat(dot(n,e));
 float cone=.54+.46*up;
 if(office)cone*=.6+.4*pow(abs(cos(P.z*.97)),2.);
 if(hall)cone*=.5+.5*pow(abs(cos(P.z*.89)),2.);
 vec3 light=ambient+cone*(key*direct*.89+side*rim*.81);
 vec3 rgb=base*light;
 rgb+=pow(sat(dot(normalize(v+d),n)),k==1.?44.:22.)*key*(k==1.?.23:.047);
 rgb+=edge*mix(key,side,smoothstep(-.4,.45,n.x))*(.072+.36*rim+.15*direct);
 if(k==9.)rgb=base*(light*.87+.122)+.17*key*pow(sat(dot(n,normalize(vec3(.42,.2,.72)))),2.)+edge*side*.185;
 if(k==11.||k==27.){
   float strip=abs(sin((P.x+.05*grain)*1.66));
   rgb+=mix(ice,side,step(0.,P.x))*pow(strip,14.)*(.065+.044*grain+flash*.4)*edge;
   if(k==11.)rgb+=.037*ice*grain+.18*hot*exp(-abs(P.x+4.35)*1.73)*grain;
   if(k==27.&&fract(uv.x)<.006)rgb*=.37;
 }
 if(k==2.)rgb+=vec3(.007,.012,.026)*grain;
 if(hotel&&k<17.){
   float r=length(P-vec3(-2.36,1.1,-1.87));
   rgb+=base*vec3(1.,.314,.085)*.85/(.55+1.4*r*r);
   rgb+=vec3(.36,.055,.015)*exp(-1.68*r);
   if(P.x>1.9)rgb+=base*ice*(.22+.16*sin(4.*t));
 }
 if(P.y<.025&&k!=11.) rgb*=.68;
 if(k==3.)rgb=base*1.48;
 if(k==7.)rgb=base*.69;
 if(k==14.)rgb=vec3(.033,.065,.15);
 if(k==8.)rgb=ice*(.31+.72*step(.89,fract(5.*U.y))*(1.-step(.68,abs(U.x))));
 if(k==5.)rgb=id==34.||id>=51.?vec3(.026,.045,.07)+ice*.037*edge:display(U.zy,22.,t);
 if(k>=22.&&k<=26.)rgb=display(U.xy,k,t);
 if(k==28.)rgb=base*(.52+.53*grain);
 if(k==29.)rgb=base*(.42+flash*2.1);
 if(id==40.)rgb+=vec3(.064,.202,.54)*(.15+flash)*exp(-.47*abs(P.x+3.2));
 if(k==30.)rgb=base*(.7+.15*up);
 if(k==31.)rgb=base;
 if(k==32.){
   vec2 rip=P.xz*vec2(4.,87.)+vec2(.3*t+sin(6.*P.z),.86*t);
   float noise=hash(floor(rip));
   rgb=mix(vec3(.066,.174,.357),vec3(.813,.168,.373),.3+.4*sin(P.x*1.7))*(.7+.44*noise);
   rgb+=vec3(1.,.46,.186)*exp(-abs(P.x-2.65+noise*1.4)*.75)*noise;
 }
 // MASK
 if(office&&k==2.)rgb+=ice*.085*max(0.,-n.z);
 if((id==17.||id==18.||id==19.||id==27.)&&k!=3.)rgb+=vec3(.42,.18,.03)*exp(-2.6*length(P-vec3(-.68,1.17,0.)));
 float mist=1.-exp(-dist*(office?.036:.019));
 rgb=mix(rgb,warm?vec3(.2,.158,.115):vec3(.078,.144,.216),mist);
 color=vec4(rgb,1.);
}
