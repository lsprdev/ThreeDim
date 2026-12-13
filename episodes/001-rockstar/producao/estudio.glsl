 // Soft key and two edge lights, relative to the camera.
 vec3 V=normalize(eye-P);
 vec3 X=normalize(cross(V,vec3(0.,1.,0.)));
 vec3 Y=cross(X,V);
 vec3 key=normalize(V*.81+Y*.96-X*.85);
 vec3 fill=normalize(V*.2+X*.75+Y*.17);
 float rim=pow(1.-max(0.,dot(n,V)),2.65);
 vec3 shade=base*(.57+.19*n.y+.65*max(dot(n,key),0.));
 shade+=base*vec3(.3,.44,.6)*max(dot(n,fill),0.);
 shade+=vec3(.91,.95,1.)*pow(max(dot(n,normalize(V+key)),0.),(k==1.?48.:14.))*(k==1.?.26:.052);
 shade+=rim*mix(vec3(.29,.41,.64),vec3(.89,.24,.16),smoothstep(-.6,.85,dot(X,n)))*.55;
 if(k==3.||k==5.||k==7.||k==8.)shade=rgb;
 if(k==9.)shade*=.74;
 if(k==17.){
   vec2 q=(vec2(abs(U.x)/.132,U.y/.159)-vec2(.68,-.088))/vec2(.194,.15);
   shade*=mix(vec3(1.),vec3(1.,.38,.38),.66*exp(-dot(q,q)));
   shade*=.84-.37*smoothstep(.075,.16,U.y);
 }
 if(k==18.||k==19.||k==20.)shade=base*(.46+.46*max(0.,dot(n,key)));
 color=vec4(shade,1.);
