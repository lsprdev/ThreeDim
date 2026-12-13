#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 ax;
layout(location=3) in vec4 ay;
layout(location=4) in vec4 az;
layout(location=5) in vec4 color;
out vec3 P,N,U;flat out vec4 M;
uniform mat4 viewMatrix,projectionMatrix;
void main(){
 mat3 m=mat3(ax.xyz,ay.xyz,az.xyz);
 P=m*position+vec3(ax.w,ay.w,az.w);
 U=position;M=color;
 N=m*(normal/vec3(dot(ax.xyz,ax.xyz),dot(ay.xyz,ay.xyz),dot(az.xyz,az.xyz)));
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
