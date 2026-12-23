// Luz, ceu e neblina comuns a todos os materiais. O ceu e uma textura HDR (raiz cubica, escala 12).
const LUZ = (LEVE ? '\n#define LEVE\n' : '') + `
  uniform sampler2D tSky; 
  const vec3 SUN=vec3(${SUN.map(v => v.toFixed(5)).join(',')}); const vec3 ESUN=vec3(13.3,7.9,3.35); const float PI=3.14159265;
  float ss0(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
  vec3 sky(vec3 d,float lod){float e=asin(clamp(d.y,0.,1.)); e*=mix(.667,1.,ss0(e/.9)); vec2 uv=vec2(fract(atan(d.z,d.x)/6.2831853+.11389),clamp(sqrt(e/1.5707963),.012,.985)); 
    float l=min(lod,8.); float e0=.5/4096.*exp2(l); uv.x=clamp(uv.x,e0,1.-e0); vec3 c=textureLod(tSky,uv,l).rgb; c=c*c*c*12.; float l0=dot(c,vec3(.3,.5,.2)); return max(vec3(0.),mix(vec3(l0),c,1.06))*vec3(1.05,1.03,1.16);}
  vec3 amb(vec3 n){ // irradiancia do ceu + rebote do mar
    vec3 up=vec3(.62,.60,.66),fr=vec3(2.1,1.30,.66),bk=vec3(.70,.66,.62),dn=vec3(.10,.17,.17);
    float f=dot(n,normalize(vec3(SUN.x,.15,SUN.z)))*.5+.5; vec3 h=mix(bk,fr,f*f); return mix(mix(h,dn,clamp(-n.y,0.,1.)),up,clamp(n.y,0.,1.)*.75);}
  vec3 haze(vec3 c,vec3 P,vec3 cam,float k){vec3 v=P-cam; float L=length(v); v/=L;
#ifdef LEVE
    L-=60.; if(L<=0.)return c;
#endif
    float h=exp(-max(P.y,0.)/520.);
    vec3 T=exp(-L*vec3(1.,1.18,1.5)*k*(.35+.65*h)/9500.); vec3 s=sky(normalize(vec3(v.x,.03+max(v.y,0.)*.35,v.z)),6.); return c*T+s*.62*(1.-T);}
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
#ifdef LEVE
  uniform highp sampler2D tRui; float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tRui,(i+f+.5)/256.,0.).r;}
#else
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
#endif
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
  float ggx(vec3 N,vec3 H,float a){float a2=a*a,n=max(dot(N,H),0.),q=n*n*(a2-1.)+1.;return a2/(PI*q*q);}
`;
