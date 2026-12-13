#include <dlfcn.h>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
using P=void*;
#define EGL(a,b,...) auto b=(a(*)(__VA_ARGS__))dlsym(eg,#b);
#define GL(a,b,...) auto b=(a(*)(__VA_ARGS__))dlsym(gl,#b);
P eg=dlopen("libEGL.dylib",RTLD_NOW), gl=dlopen("libGLESv2.dylib",RTLD_NOW);
EGL(P,eglGetPlatformDisplay,unsigned,P,long*)
EGL(int,eglInitialize,P,int*,int*)
EGL(int,eglChooseConfig,P,int*,P*,int,int*)
EGL(P,eglCreatePbufferSurface,P,P,int*)
EGL(P,eglCreateContext,P,P,P,int*)
EGL(int,eglMakeCurrent,P,P,P,P)
GL(const char*,glGetString,int)
void init(int w,int h){
 if(!eg||!gl){puts(dlerror());exit(1);}
#ifdef THREEDIM_METAL
 // EGL_PLATFORM_ANGLE_TYPE_METAL_ANGLE, apenas no binário experimental.
 long attrs[]={0x3203,0x3489,0x3038};
#else
 long attrs[]={0x3203,0x3450,0x3209,0x3487,0x3038};
#endif
 P d=eglGetPlatformDisplay(0x3202,nullptr,attrs);
 int major,minor;
 if(!eglInitialize(d,&major,&minor)){fprintf(stderr,"failed egl\n");exit(1);}
 int c[]={0x3033,1,0x3040,64,0x3024,8,0x3025,24,0x3038},n=0; P cfg;
 eglChooseConfig(d,c,&cfg,1,&n); if(!n)exit(2);
 int p[]={0x3057,w,0x3056,h,0x3038},cc[]={0x3098,3,0x3038};
 P s=eglCreatePbufferSurface(d,cfg,p),ctx=eglCreateContext(d,cfg,nullptr,cc);
 if(!eglMakeCurrent(d,s,s,ctx))exit(3);
 fprintf(stderr,"renderer %s\n",glGetString(0x1F01));
}
