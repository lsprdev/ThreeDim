// A pulse in D minor. The clock repeats it at half speed under the threat.
// Atmospheric layers, foley and reverberation are generated locally in stereo.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include "pontos.h"
#define S 48000
#define N (265*S)
#define TAU (2*M_PI)
static float mix[N][2];
double rnd(void){return rand()/(double)RAND_MAX;}
double sm(double x){x=fmax(0,fmin(1,x));return x*x*(3-2*x);}
void tone(double a,double f,double vol,double attack,double decay,double sweep,double pan){
 for(int i=(int)(S*a);i<N&&i<S*(a+7.3*decay);i++){
  if(i<0)continue;
  double t=i/(double)S-a,p=TAU*(t*f+sweep*.065*(1-exp(-15.38*t)));
  double q=(1-exp(-t/attack))*exp(-t/decay)*vol*(sin(p)+.235*sin(p*1.999)+.066*sin(p*4.014));
  mix[i][0]+=q*(1-pan);mix[i][1]+=q*pan;
 }
}
void rustle(double a,double len,double gain,double hi,double pan){
 double lo=0,x=0;
 for(int i=(int)(a*S);i<N&&i<S*(a+len);i++){
  double y=rnd()-.5;
  x+=hi*(y-x);lo+=hi*.12*(x-lo);
  double v=gain*(x-lo)*sin(M_PI*(i/(double)S-a)/len);
  if(i>=0){mix[i][0]+=v*(1-pan);mix[i][1]+=v*pan;}
 }
}
void hit(double a,double vol){
 tone(a,41.2,vol,.007,.65,94,.5);tone(a+.016,73.42,.42*vol,.019,.91,24,.48);
 rustle(a-.03,.249,.93*vol,.14,.36);rustle(a-.88,1.31,.85*vol,.038,.67);
}
int main(void){
 srand(394);
 const double root[]={73.416,55,58.27,65.406,73.416,87.31,58.27,55};
 for(int m=0;m<33;m++){
  double a=m*8.,f=root[m%8],g=m>=28?.78:1.;
  for(int j=0;j<2;j++){
   tone(a, f+.26*j, .086*g,1.14,3.91,.1,j?.71:.29);
   tone(a+.16,f*1.501+.35*j,.052*g,1.53,4.26,.11,j?.34:.66);
   tone(a+.13,f*3.006-.32*j,.015*g,1.69,3.05,-.5,j?.91:.09);
  }
  for(int j=0;j<8;j++){
   double b=a+j;
   if(b>252||(b>146&&b<153))continue;
   if(j%2==0||m>=14&&m<=22)tone(b, f*.999,.083,.006,.214,12,.5);
   if(j%4==0)tone(b+.161, f*1.999,.037,.035,.297,-4,.575);
   if(m>3&&m<24&&j%2==1)rustle(b+.5,.073,.038,.67,.35);
  }
 }
 // Sparse recurring motif, thinning out on the final return to the room.
 int starts[]={11,13,16,18,20,22,25,26,29,32,36,39,43,45,47,50,51};
 double melody[]={293.66,220.,233.08,146.83};
 for(int n=0;n<17;n++)for(int j=0;j<4;j++){
  double f=melody[j]*(n%3==2?1.5:1);
  double a=cut[starts[n]]+.13+j*.791;
  tone(a,f,.032,.024,1.123,1.19,j%2?.77:.32);
  tone(a+.017,2.008*f,.012,.046,.66,4,j%2?.34:.79);
 }
 int beats[]={18,20,24,25,27,31,34,36,38,40,43,45,47,49,50,52};
 for(int j=0;j<16;j++)hit(cut[beats[j]],.25+(j%3==1?.099:0));
 int rain[]={16,26,30,31,40,51,52};
 for(int j=0;j<7;j++)for(int side=0;side<2;side++){
  int k=rain[j];
  double len=cut[k+1]-cut[k];
  rustle(cut[k]-.6,len+1.1,.112,.42,side);
  rustle(cut[k]-.5,len+1.06,.27,.052,side);
  for(int i=0;i<64;i++)rustle(cut[k]+rnd()*len,.044,.065,.65,rnd());
 }
 for(int j=0;j<2;j++)for(int i=0;i<76;i++){
  double a=cut[j?17:11]+.1+i*.12+.05*rnd(),p=rnd()*.66+.17;
  rustle(a,.023,.158,.48,p);tone(a,255+100*rnd(),.026,.001,.016,155,p);
 }
 for(int i=0;i<90;i++){
  double a=cut[20]+.017*i;
  rustle(a,.014,.071,.55,rnd());tone(a,241+702*rnd(),.012,.002,.038,-62,rnd());
 }
 for(int i=0;i<13;i++){
  double a=cut[32]+.286+i*.541;
  tone(a,88,.096,.013,.048,60,.442);rustle(a,.108,.122,.24,.526);
 }
 double lock=cut[33]+(cut[34]-cut[33])*.6289;
 hit(lock,.21);rustle(lock,.047,.351,.45,.62);tone(lock+.034,186,.14,.003,.103,-39,.44);
 for(int j=0;j<5;j++){
  double a=cut[38]+.048+j;
  tone(a,814,.03,.001,.049,386,.6);tone(a,128,.069,.002,.072,-45,.48);
 }
 for(int j=0;j<4;j++)tone(cut[40]+j*.795,448+(j%2)*133,.022,.149,.379,36,.28+j*.11);
 tone(cut[52]+.14,110,.082,.04,2.409,-.9,.44);
 for(int i=0;i<N;i++){
  double t=i/(double)S;
  double fade=sm(t/.55)*(1-sm((t-262.61)/2.34))*(1-.54*sm((t-147.55)/.36)*(1-sm((t-153.)/.36)));
  for(int s=0;s<2;s++){
   for(int n=0;n<3;n++){
    int b=i-(int)(S*(.191+.091*n+.013*s));
    if(b>=0)mix[i][s]+=.111*mix[b][1-s];
   }
   mix[i][s]=tanh(mix[i][s]*1.22)*fade;
  }
 }
 fwrite(mix,sizeof(float),N*2,stdout);
}
