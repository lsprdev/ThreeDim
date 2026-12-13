#include "angle.h"
#include <string>
using U=unsigned;using I=int;using F=float;
GL(U,glCreateShader,U) GL(void,glShaderSource,U,I,const char**,I*) GL(void,glCompileShader,U)
GL(void,glGetShaderInfoLog,U,I,I*,char*) GL(U,glCreateProgram) GL(void,glAttachShader,U,U)
GL(void,glLinkProgram,U) GL(void,glUseProgram,U) GL(void,glGetProgramInfoLog,U,I,I*,char*)
GL(I,glGetUniformLocation,U,const char*) GL(I,glGetAttribLocation,U,const char*)
GL(void,glUniformMatrix4fv,I,I,I,F*) GL(void,glUniform3fv,I,I,F*) GL(void,glUniform4fv,I,I,F*)
GL(void,glEnable,U) GL(void,glDisable,U) GL(void,glDepthMask,U) GL(void,glBlendFunc,U,U)
GL(void,glClear,U) GL(void,glGenBuffers,I,U*) GL(void,glBindBuffer,U,U)
GL(void,glBufferData,U,long,P,U) GL(void,glEnableVertexAttribArray,U)
GL(void,glVertexAttribPointer,U,I,U,I,I,P) GL(void,glVertexAttribDivisor,U,U)
GL(void,glDrawArraysInstanced,U,I,I,I) GL(void,glReadPixels,I,I,I,I,U,U,P)
GL(U,glGetError)
I readInt(){I i;if(fread(&i,4,1,stdin)<1)exit(0);return i;}
void read(P p,I n){if(n&&fread(p,1,n,stdin)!=n)exit(1);}
GL(void,glGenTextures,I,U*) GL(void,glBindTexture,U,U) GL(void,glTexImage2D,U,I,I,I,I,I,U,U,P)
GL(void,glTexParameteri,U,U,I) GL(void,glActiveTexture,U) GL(void,glUniform1i,I,I)
GL(void,glBindFramebuffer,U,U) GL(void,glGenFramebuffers,I,U*) GL(void,glFramebufferTexture2D,U,U,U,U,I)
GL(void,glDrawArrays,U,I,I) GL(void,glUniform1f,I,F)
U program(){
 U prog=glCreateProgram();
 for(U type:{35633,35632}){
 I len=readInt();std::string src(len,' ');read(src.data(),len);
 auto shader=glCreateShader(type);const char *s=src.c_str();glShaderSource(shader,1,&s,nullptr);glCompileShader(shader);
 char msg[2048]={};glGetShaderInfoLog(shader,2048,nullptr,msg);if(msg[0])fprintf(stderr,"%s\n",msg);glAttachShader(prog,shader);
 }
 glLinkProgram(prog);char msg[2048]={};glGetProgramInfoLog(prog,2048,nullptr,msg);if(msg[0]){fprintf(stderr,"%s\n",msg);exit(2);}return prog;
}
int main(){
 I w=readInt(),h=readInt();init(w,h);
 U prog=program(),fx=program(),fbo,tx[2];
 glGenFramebuffers(1,&fbo);glBindFramebuffer(36160,fbo);glGenTextures(2,tx);
 for(int i=0;i<2;i++){
 glActiveTexture(33984+i);glBindTexture(3553,tx[i]);
 glTexImage2D(3553,0,i?33190:32856,w,h,0,i?6402:6408,i?5125:5121,nullptr);
 glTexParameteri(3553,10241,i?9728:9729);glTexParameteri(3553,10240,i?9728:9729);
 glTexParameteri(3553,10242,33071);glTexParameteri(3553,10243,33071);
 glFramebufferTexture2D(36160,i?36096:36064,3553,tx[i],0);
 }
 int ng=readInt();U b[64];glGenBuffers(ng+1,b);int count[64];std::vector<float> tmp(1000000);F* buf=tmp.data();
 for(int j=0;j<ng;j++){I n=readInt();read(buf,n);count[j]=n/24;glBindBuffer(34962,b[j]);glBufferData(34962,n,buf,35044);}
 for(int i=0;i<6;i++){glEnableVertexAttribArray(i);glVertexAttribDivisor(i,i>=2);}
 std::vector<unsigned char> img(w*h*4);
 auto loc=[&](auto a){return glGetUniformLocation(prog,a);};
 glUseProgram(fx);glUniform1i(glGetUniformLocation(fx,"rgb"),0);glUniform1i(glGetUniformLocation(fx,"dep"),1);
 for(int f=0;;f++){
 readInt();read(buf,40*4);glUseProgram(fx);glUniform4fv(glGetUniformLocation(fx,"mood"),1,buf+35);glUniform1f(glGetUniformLocation(fx,"focus"),buf[39]);
 glBindFramebuffer(36160,fbo);glEnable(2929);glUseProgram(prog);
 glUniformMatrix4fv(loc("viewMatrix"),1,0,buf);glUniformMatrix4fv(loc("projectionMatrix"),1,0,buf+16);
 glUniform3fv(loc("eye"),1,buf+32);glUniform4fv(loc("mood"),1,buf+35);
 glClear(16640);
 for(int j=0;j<ng;j++){
 int n=readInt();if(!n)continue;read(buf,n);
 glBindBuffer(34962,b[j]);
 for(int a=0;a<2;a++)glVertexAttribPointer(a,3,5126,0,24,(P)(long)(12*a));
 glBindBuffer(34962,b[ng]);glBufferData(34962,n,buf,35040);
 for(int a=0;a<4;a++)glVertexAttribPointer(a+2,4,5126,0,64,(P)(long)(16*a));
 glDrawArraysInstanced(4,0,count[j],n/64);
 }
 glBindFramebuffer(36160,0);glDisable(2929);glUseProgram(fx);glDrawArrays(4,0,3);
 glReadPixels(0,0,w,h,6408,5121,img.data());
 if(auto err=glGetError()){fprintf(stderr,"Error %x\n",err);exit(1);}
 fwrite(img.data(),1,img.size(),stdout);
 }
}
