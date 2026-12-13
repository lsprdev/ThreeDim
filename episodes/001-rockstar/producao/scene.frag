#version 300 es
precision highp float;
in vec3 P,N,U;flat in vec4 M;
uniform vec3 eye;
uniform vec4 mood;
out vec4 color;
float hash(vec2 p){vec3 x=fract(vec3(p.xyx)*.1031);x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float sat(float x){return clamp(x,0.,1.);}
vec3 ice=vec3(.32,.66,1.),blood=vec3(1.,.065,.033);
vec3 tv(vec2 q,float t){
 vec2 uv=q*.5+.5;
 if(t<27.){
  vec3 a=ice*(.36+.51*uv.y+.08*sin(93.*q.y));
  a*=.3+.7*smoothstep(14.75,15.08,t);
  vec2 pix=fract(uv*vec2(21.,12.));
  if(t>15.1&&abs(q.x)<.35&&abs(q.y)<.021)a*=q.x<-.35+.063*(t-15.)?1.57:.32;
  return a;
 }
 vec2 grid=uv*vec2(10.,9.),f=fract(grid);
 float id=floor(grid.x)+10.*floor(grid.y);
 if(f.y<.1||f.y>.97||f.x<.032||f.x>.973||t<27.+(id*.010))return vec3(.009,.02,.04);
 vec2 p=f+vec2(.16*t+4.*id,0.);
 float rnd=hash(vec2(id,8.));
 float row=hash(vec2(floor(p.x*9.),id));
 vec3 tone=mix(vec3(.065,.43,.81),vec3(.78,.09,.075),step(.72,rnd));
 vec3 r=tone*(.26+f.y*.75);
 if(f.y<.31+.44*row)r=tone*(.08+.28*step(.68,hash(floor(p*60.))));
 if(f.y<.26)r=tone*.22;
 if(f.y<.17&&f.y>.15&&f.x<.3)r=vec3(.9);
 return r;
}
vec3 light(vec3 base,vec3 n,vec3 v,vec3 dir,vec3 hue,float rough,float spec){
 vec3 l=normalize(dir);vec3 h=normalize(l+v);
 float ndl=max(0.,dot(n,l)),nh=max(dot(n,h),0.);
 float a=rough*rough;
 float d=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.)+.0001);
 float f=spec+(1.-spec)*pow(sat(1.-dot(h,v)),5.);
 return hue*(base*ndl+d*f*min(1.,ndl*5.)*.48);
}
void main(){
 float t=mood.x,k=M.a,shot=mood.y;
 vec3 base=M.rgb,n=normalize(N),v=normalize(eye-P);
 if(dot(n,v)<0.)n=-n;
 float dist=length(eye-P);
 float rough=k==1.? .32 : k==9.? .43:.69;
 float spec=k==1.?.19:.045;
 vec2 st=abs(n.y)>.65?P.xz:abs(n.x)>.65?P.zy:P.xy;
 float salt=hash(floor((st+P.zy*.31)*1632.));
 if(k==6.){
 vec2 b=P.xy*vec2(3.94,12.1);b.x+=.5*mod(floor(b.y),2.);
 vec2 a=fract(b);
 base*=.53+.38*hash(floor(b))+.26*salt;
 if(a.y<.073||a.x<.028)base=vec3(.43,.365,.34);
 }
 if(k==4.)base*=.52+.24*noise(st*vec2(9.,179.))+.18*noise(st*vec2(10.,80.))+.12*salt;
 if(k==2.)base*=.82+.32*salt+.067*sin(1529.*st.x)*sin(1654.*st.y);
 if(k==13.)base*=.83+.13*noise(st*37.)+.11*salt;
 if(k==10.&&fract(14.*U.z+U.x)>.74)base*=.44;
 if(k==15.)base*=.22+smoothstep(.01,.04,U.y+.16+.4*noise(U.zz*3.)+.07*noise(U.zz*23.))*.55;
 if(k==16.&&abs(U.x)<.42&&abs(U.z)<.43&&abs(U.z)>.06)base*=.12;
 vec3 cool=vec3(.48,.73,1.),hot=vec3(1.,.13,.045);
 vec3 rgb=base*vec3(.044,.067,.12);
 if(P.z>2.735&&shot<=2.){
  rgb+=light(base,n,v,vec3(2.,3.,.79),ice*.65,rough,spec);
  rgb+=light(base,n,v,vec3(-5.,2.,4.2)-P,blood*3.2/(1.+.85*pow(length(P-vec3(-5.,2.,4.)),2.)),rough,spec);
  rgb+=light(base,n,v,vec3(5.,1.7,5.3)-P,ice*4./(1.+pow(length(P-vec3(5.,1.7,5.3)),2.)),rough,spec);
  if(k==11.){
   vec2 wet=vec2(P.x,P.z);
   float r=noise(wet*vec2(7.,74.))+.42*noise(wet*vec2(4.,12.))+.29*salt;
   float ref=sin(P.z*18.)*.09+.67*(r-.7);
   float red=exp(-abs(P.x+4.35+ref)*1.52),lamp=exp(-abs(P.x-4.27+ref)*1.5);
   rgb*=.34+salt*.44;
   rgb+=r*r*(vec3(1.,.038,.01)*red+ice*lamp*.7);
  }
 }else if(shot==3.){
  float l=1.25-smoothstep(.09,.45,length(P.xz));
  rgb+=light(base,n,v,vec3(.08,.41,-.5)-P,vec3(.61,.86,1.1)*l*1.27,.48,.10);
  rgb+=light(base,n,v,vec3(-.34,.18,.51)-P,hot*.74,.52,.09);
  rgb*=.88+.21*salt;
 }else{
  float flick=.98+.035*sin(22.*t)+.043*sin(16.*t);
  float energy=(shot==4.? .24+.76*smoothstep(14.75,15.08,t):1.)*flick;
  vec3 monitor=vec3(2.36,1.45,-.453)-P;
  vec3 window=vec3(.28,2.05,2.48)-P;
  vec3 lamp=vec3(-2.31,1.07,-1.87)-P;
  float nearness=1./(1.+.25*dot(monitor,monitor));
  float cove=1.-.45*exp(-6.*max(0.,min(P.y,min(2.85-abs(P.x),P.z+3.))));
  rgb+=light(base,n,v,monitor,vec3(.16,.46,.88)*energy*(.49+1.18*nearness),rough,spec);
  rgb+=light(base,n,v,window,vec3(.19,.42,.83)*.56,rough,.077);
  rgb+=light(base,n,v,lamp,vec3(.98,.28,.079)*.93/(.296+dot(lamp,lamp)*1.6),rough,spec);
  vec3 rim=vec3(-2.25,1.34,-1.88)-P;
  rgb+=light(base,n,v,rim,vec3(1.,.015,.008)*.42,rough,spec);
  rgb+=light(base,n,v,vec3(-1.46,.15,1.),blood*(.205+.173*sin(4.1*t)),rough,.13);
  if(P.y<.67&&P.x<-.15){
   float shadow=length((P.xz-vec2(-.71,-.47))*vec2(1.46,1.18));
   rgb*=.36+.64*smoothstep(.26,.66,shadow);
  }
  if(P.x<-.2&&P.x>-1.36&&P.y>.66&&P.y<1.72&&abs(P.z+.47)<.6){
   float edge=pow(1.-sat(dot(n,v)),3.);
   float wrap=smoothstep(-.29,.12,-n.z+.05*n.y);
   rgb+=vec3(.64,.05,.015)*edge*wrap+ice*.35*edge*(1.-wrap);
   if(k==9.&&P.y>1.11)rgb*=.19+.81*smoothstep(-.35,.64,n.x+.1-.58*n.y);
   if(k==2.)rgb+=vec3(.011,.022,.039)*salt;
  }
  if(P.y<.81&&P.x>2.06){
    rgb+=light(base,n,v,vec3(2.13,.87,-.4)-P,vec3(1.,.09,.012)*1.3,.31,.11);
    rgb+=light(base,n,v,vec3(2.,1.19,.37)-P,ice*.57,.4,.21);
    if(P.y<.757)rgb*=.25+.75*smoothstep(.02,.06,length((P.xz-vec2(2.28,-.07))*vec2(.49,1.)));
  }
  float y=P.y;
  if(k==9.){
   rgb=rgb*.64+vec3(.42,.47,.49)*(.21+.79*max(dot(n,normalize(vec3(1.,.75,.23))),0.));
   rgb+=vec3(.15,.035,.019)*pow(1.-sat(dot(n,v)),2.);
  }
  if(k==13.||k==4.||P.y>2.78||P.y<.05){
   float hotspot=exp(-2.25*length((P-vec3(2.74,1.53,-.49))*vec3(.86,1.,.76)));
   float spill=1.5*exp(-2.45*length((P-vec3(-2.69,1.23,-1.86))));
   rgb*=.34+spill+hotspot;
   rgb+=vec3(.006,.013,.03);
  }
  if(k==2.&&P.x<-.75&&P.y<.92)rgb*=.63;
  if(P.x>1.5&&P.y<.66)rgb*=.32;
  rgb*=cove;
 }
 if(k==3.)rgb=base*1.27;
 if(shot!=3.&&P.z<2.72){
 float s=length((P-vec3(-2.44,1.06,-1.86))*vec3(1.,.85,1.));
 rgb+=vec3(.31,.055,.01)*exp(-1.73*s);
 }
 if(k==5.)rgb=tv(U.zy,t);
 if(k==7.){
   float shade=.56+.24*sin(P.x*35.)+.09*cos(P.x*17.);
   rgb=base*shade*(.768+.24*U.y);
   if(U.y>.55&&mod(floor(P.x*1.2),3.)<1.)rgb*=.19;
 }
 if(k==8.)rgb=ice*(.21+.59*step(.845,fract(5.*U.y))*(1.-step(.69,abs(U.x))));
 if(k==14.)rgb=vec3(.018,.052,.106)+.17*ice*noise(floor(P.xy*8.));
 // Local mask coordinates keep makeup and the hood's shadow on the moving face.
 if(k>=17.){
   vec2 maskUV=vec2(abs(U.x)/.132,U.y/.159);
   float blush=exp(-dot((maskUV-vec2(.68,-.088))/vec2(.194,.15),(maskUV-vec2(.68,-.088))/vec2(.194,.15)));
   float shade=1.-.71*smoothstep(.47,.97,maskUV.y+.26*maskUV.x*maskUV.x);
   shade*=.59+.41*smoothstep(.136,.211,U.z);
   vec3 glaze=mix(base,vec3(.93,.32,.31),.62*blush);
   float key=sat(dot(n,normalize(vec3(.91,.52,.42))));
   float fill=sat(dot(n,normalize(vec3(.79,-.1,-.88))));
   float reflected=pow(sat(dot(n,normalize(v+normalize(vec3(1.,.6,.6))))),48.);
   float bounce=pow(1.-sat(dot(n,v)),3.);
   if(k==17.) {
     vec3 tint=vec3(.154,.157,.244)+vec3(.44,.587,.697)*key+vec3(.28,.153,.203)*fill;
     rgb=(glaze*tint+vec3(.08,.104,.125)*reflected)*shade;
     rgb+=bounce*mix(vec3(.68,.079,.026),ice*.48,smoothstep(-.21,.12,n.z))*.69;
   } else if(k==19.) rgb=base*.44;
   else rgb=base*(.29+.6*key+.27*fill)*shade+vec3(.014,.017,.024)*reflected;
 }
 rgb+=ice*.038*(1.-exp(-dist*.24));
 if(shot<2.5)rgb+=vec3(.012,.052,.104)*smoothstep(4.,22.,dist);
 color=vec4(rgb,1.);
}
