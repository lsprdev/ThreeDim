#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#define TAU 6.283185307179586
#define S 48000
#define D (35*S)
double tracks[2][D];
double r(){return rand()/(double)RAND_MAX;}
double smooth(double x){x=fmin(1.,fmax(0.,x));return x*x*(3.-2.*x);}
void sound(double begin,double f,double amp,double decay,double attack,double sweep,double pan){
 for(int i=round(S*begin);i<D&&i<S*(begin+decay*8);i++){
 double t=i/(double)S-begin;
 double p=TAU*(f*t+sweep*(1.-exp(-t*12.))/12.);
 double a=amp*(1.-exp(-t/attack))*exp(-t/decay)*(sin(p)+.23*sin(p*2.004)+.115*sin(p*3.002));
 tracks[0][i]+=a*(1.-pan);tracks[1][i]+=a*pan;
 }
}
void noise(double start,double duration,double hz,double amp,double pan){
 double a=0,b=0;
 for(int i=S*start;i<D&&i<S*(start+duration);i++){
 double u=(i/(double)S-start)/duration,x=r()-.5;
 a+=hz*(x-a);b+=hz*.126*(a-b);
 double m=sin(TAU*.5*u)*amp*(a-b);tracks[0][i]+=m*(1.-pan);tracks[1][i]+=m*pan;
 }
}
void hit(double t,double a){
 sound(t,41.2,a,.482,.004,96,.5);
 sound(t+.015,55.,a*.46,.72,.02,10,.5);
 noise(t,.125,.12,a*2,.45);
}
int main(){
 for(int j=0;j<2;j++){
 double x=0,y=0,z=0;
 for(int i=0;i<D;i++){
 double t=i/(double)S;
 x+=.49*(r()-.5-x);y+=.032*(x-y);z+=.003*(y-z);
 double outside=1.-smooth((t-6.19)/.78);
 double env=(.76+.115*sin(2.5*t)+.1*sin(.61*t))*smooth(t/.25)*(1.-smooth((t-31.8)/.39));
 tracks[j][i]+=env*(outside*.32*(x-y)+(.73*outside+.22)*(y-z)+.74*z);
 }
 }
 for(int i=0;i<228;i++)sound(r()*6.28,400+1900*r(),.012*r(),.032,.00046,-175,r());
 noise(.53,3.8,.0023,5.,.54);noise(2.21,3.37,.007,1.54,.42);
 for(int i=0;i<5;i++) {
 double t=(double[]){0,6.51,13.8,21.6,26.87}[i],b=(double[]){55.,41.2,55.,41.2,36.71}[i];
 sound(t,b,.207,4.3,.47,0,.5); sound(t,b*2.001,.087,3.8,1.62,0,.18);
 sound(t,b*3.001,.047,2.98,.56,.44,.81);sound(t+.26,b*3.96,.037,3.09,.6,.26,.27);
 sound(t+.52,b*4.012,.026,2.83,.81,-.5,.68);
 }
 for(int i=0;i<4;i++){
 double t=(double[]){.54,8.5,13.5,22.1}[i];
 for(int j=0;j<3;j++){
 double f=(double[]){440,415.3,329.63,293.66}[i];
 sound(t+j*.36,f,.049*pow(.48,j),1.22,.024,2,j%2?.32:.63);
 sound(t+j*.37,1.498*f,.013*pow(.5,j),1.1,.062,5,j%2?.74:.34);
 }}
 for(int i=0;i<25;i++){
 double t=7.82+i*.967;
 sound(t,53,.122,.138,.006,34,.5);
 sound(t+.21,56,.055,.094,.005,24,.49);
 noise(t,.035,.21,.11,.3);
 }
 hit(10,.18);noise(9.47,.72,.056,.58,.46);
 noise(14.74,.082,.55,.26,.68);noise(14.79,.377,.25,.22,.52);
 sound(14.76,2460,.017,.23,.005,510,.58);
 sound(14.83,100.,.038,1.74,.031,0,.36);
 for(int i=0;i<5;i++){
 double t=18.08+.388*i;
 noise(t,.039,.41,.23,.48);sound(t,350,.044,.028,.001,140,.55);
 }
 noise(19.65,.55,.04,.59,.27);hit(22,.25);
 for(int i=0;i<90;i++){
 double t=27+.0104*i;noise(t,.012,.39,.115,r());
 sound(t,130+784*r(),.012,.041,.0016,-23,r());
 }
 for(int i=0;i<5;i++){
 double t=26.+i*.052;
 for(int j=0;j<6*S;j++){
 double u=j/(6.*S),p=TAU*(u*6.*(109.6+27.5*i)+61.*u*u);
 int k=j+S*t;
 tracks[i%2][k]+=.013*u*sin(p);
 }}
 noise(30.2,2.1,.026,.62,.44);
 for(int i=0;i<D;i++){
 double t=i/(double)S;for(int j=0;j<2;j++)tracks[j][i]*=(1.-smooth((t-31.93)/.26));
 }
 hit(33.28,.551);
 sound(33.28,73.42,.176,.798,.002,33,.5);sound(33.28,147,.082,.645,.001,15,.27);
 noise(33.26,.083,.68,.58,.63);noise(33.26,1.63,.012,1.32,.48);
 for(int i=0;i<D;i++){
 float v[2];for(int j=0;j<2;j++)v[j]=tanh(tracks[j][i]*1.75)*smooth((D-i)/15600.);
 fwrite(v,4,2,stdout);
 }
}
