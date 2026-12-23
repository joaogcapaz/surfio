// Malha unica que vai da areia ate o horizonte, passando pela parede, crista e costas da onda.
function criaAgua(U) {
  const vs = LUZ + Onda.GLSL + `
  in vec3 position; in vec2 st; uniform mat4 projectionMatrix,viewMatrix; uniform vec3 cameraPosition; uniform sampler2D tFoam;
  out vec3 vP,vN; out vec4 vI; out vec4 vJ;
#ifdef LEVE
  out float vV;
#endif

  float swell(vec2 p){return .16*sin(p.y*.23+p.x*.045+uTime*.9)+.10*sin(p.y*.51-p.x*.12+uTime*1.35)+.055*sin(p.x*.83+p.y*.62-uTime*1.9)+.035*sin(p.x*1.7-p.y*1.3+uTime*2.6);}
  vec3 W(float X,float seg,float t,out float arc,out float foam){
    float d=uDir*(X-uCurl); Sh s=shape(d); float y,z; foam=0.;
    float jag=(textureLod(tFoam,vec2(X*.031,uTime*.05),5.).b-.5); s.pm+=jag*.9*s.k*s.b;
    float br=1.-ss(-7.,-1.5,d); br*=uG; // trecho ja quebrado
    if(seg<.5){ z=-(uZw+uFz)*pow(t,2.2); y=0.; arc=z; }
    else if(seg<1.5){ vec2 q=faceP(s,t); y=q.x; z=q.y; arc=t*mix(1.12*s.wf,s.R*s.pm,s.b); }
    else if(seg<2.5){ // labio: espessura e topo do tubo
      float pe=min(s.pm,2.5-.9*(1.-s.k)); float p=mix(s.pm,pe,t),r=s.R+(.03+.55*uLb*s.k*sqrt(t)); vec4 q=cv(p); vec2 a=q.xy*s.R+q.zw*(r-s.R)*mix(1.,.45,ss(2.6,4.2,p)); vec2 c=faceP(s,1.); a=c+(a-cv(s.pm).xy*s.R)*s.b; y=a.x; z=a.y; arc=s.R*s.pm+t*(s.pm-pe)*r+t*.3; foam=(1.-t*.75)*s.b*.8; float cr=textureLod(tFoam,vec2(X*.19,uTime*.11),2.).g-.42,c2=textureLod(tFoam,vec2(X*.57+.3,uTime*.23),1.).g-.42; y+=sin(3.1416*min(1.,t*1.15))*(cr*.42+c2*.22)*s.b*(1.-ss(uT+3.,uT+16.,d))*uG*min(1.,uH/3.); }
    else { float pe=min(s.pm,2.5-.9*(1.-s.k)),r=s.R+.03+.55*uLb*s.k; vec4 q0=cv(pe); vec2 a=faceP(s,1.)+(q0.xy*s.R+q0.zw*(r-s.R)-cv(s.pm).xy*s.R)*s.b; float w=12000.*pow(t,4.6); float Lb=mix(5.4,3.3,s.b)*s.H*.72; z=a.y+w; y=a.x*exp(-w*w/(Lb*Lb)); arc=s.R*1.7+w; 
      for(int i=1;i<4;i++){float c=float(i)*62.+6.*sin(X*.02+float(i)*2.),q=(w-c)/(8.5); y+=1.15*uH/2.8*exp(-q*q)*(.7+.3*sin(X*.031+float(i)*1.9));}
      foam=(1.-ss(0.,1.6,w))*s.b*.55; }
    if(br>0.&&seg>.5){ // espuma: monte turbulento
      float zz=seg<1.5?mix(-2.2,s.R*.9,t):seg<2.5?mix(s.R*.9,s.R*1.05,t):z; float h=uH*.80*exp(d*.012); float q=(zz-s.R*.75)/(zz<s.R*.75?2.1:2.7);
      float n=textureLod(tFoam,vec2(X*.045+uTime*.02,(zz+uZw)*.05+uTime*.10),4.).b-.5,n2=textureLod(tFoam,vec2(X*.13-uTime*.05,zz*.13+uTime*.22),4.).b-.5,n3=textureLod(tFoam,vec2(X*.31,zz*.31+uTime*.4),4.).g-.5;
      float m=exp(-q*q*(1.+n)),mm=m*ss(.05,.26,m); arc=mix(arc,zz,br); float yy=h*mm*(1.+1.15*n+.75*n2)+.5*n3*mm; y=mix(y,max(yy,seg>2.5?y*.0+yy:yy),br); z=mix(z,zz+1.6*n2*m,br); foam=max(foam,br*ss(.10,.30,m)); }
    float far=seg<.5?ss(0.,9.,-z):seg>2.5?ss(1.,16.,z-s.R):0.; vec2 wp=vec2(X,z+uZw);
    y+=far*swell(wp)*mix(1.,.35,ss(30.,0.,wp.y));
    return vec3(X,y,uZw+z);
  }
  void main(){
    float X=uX+position.x*uDir,a0,f0,a1,f1; float e=st.y>.985?-.012:.012, ex=.12+abs(position.x)*.004;
    vec3 p=W(X,st.x,st.y,a0,f0),px=W(X+ex,st.x,st.y,a1,f1),pt=W(X,st.x,st.y+e,a1,f1);
    vec3 n=cross((pt-p)*sign(e),px-p)*(st.x<.5?-1.:1.); vN=normalize(n+vec3(0.,1e-7,0.)); vP=p; float d=uDir*(X-uCurl); Sh s=shape(d);
    vI=vec4(f0,st.x+st.y*.9995,a0,d); vJ=vec4(s.k,s.b,s.H,s.R);
#ifdef LEVE
    vV=sunVis(p);
#endif
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`;
  const fs = LUZ + Onda.GLSL + `
  in vec3 vP,vN; in vec4 vI,vJ; out vec4 o;
#ifdef LEVE
  in float vV;
#define sunVis(p) vV
#endif
  uniform vec3 cameraPosition; uniform sampler2D tWater,tFoam; uniform float uCut,uRas,uPr; uniform mat4 uSM; uniform sampler2D tSh;
  vec2 wn(vec2 uv,float l){return textureLod(tWater,uv,l).rg*2.-1.;}
  vec2 wg(vec2 uv){return texture(tWater,uv).rg*2.-1.;}
  vec2 wr(vec2 uv){vec3 q=texture(tWater,uv).rgb;return (q.rg*2.-1.)*clamp((.5-q.b)*11.,-1.,1.)*1.5;} // dobra a altura no meio: crista fina e viva em vez de calombo
  void main(){
    vec3 V=cameraPosition-vP; float L=length(V); V/=L; float seg=floor(vI.y),t=fract(vI.y),d=vI.w,arc=vI.z,k=vJ.x,b=vJ.y,H=vJ.z;
    float face=seg==1.?1.:0.,fw=face*ss(.03,.3,t); vec3 Ng=normalize(vN); if(dot(Ng,V)<0.)Ng=normalize(Ng-1.02*dot(Ng,V)*V);
#ifndef SEMCORTE
    if(uCut>0.&&seg>.5&&vP.z<uZw-.12*vJ.w&&L<uCut-1.4*texture(tFoam,vec2(vP.x*.21,vI.z*.09)).b)discard; // so a cortina do labio abre passagem; parede e teto ficam
    if(L<1.1&&h21(gl_FragCoord.xy)>ss(.35,1.1,L)&&vP.y>.6)discard;
#endif
    // coordenada material: a agua fica parada no mundo e sobe pela parede quando a onda passa
    float kf=k*face; vec2 m=vec2(vP.x,uZw+arc*mix(.66,.42,kf)); const float st=1.;
    vec2 g=wg(vec2(m.x,m.y*st)*.115+uTime*vec2(.012,.02))*mix(.85,.60,fw)+wr(vec2(m.x*.55,m.y)*.21-uTime*vec2(.014,.022))*vec2(.55,1.)*mix(.9,1.15,fw)+wg(m.yx*vec2(st,1.)*.031+uTime*vec2(.006,-.008))*mix(.9,.40,fw);
    float per=ss(34.,3.,L); g+=(wr(vec2(m.x*.36-m.y*.10,m.y*.62+m.x*.09)+uTime*vec2(.03,-.045))*vec2(.6,1.)*.85+wg(vec2(m.y*st*1.35+m.x*.3,m.x*1.5)-uTime*vec2(.09,.05))*.34*ss(16.,2.,L))*per;
    // estrias verticais longas que a parede puxa
    float s1=vn(vec2(m.x*1.35+vn(m*.35)*1.5,m.y*.16)),s2=vn(vec2(m.x*3.7,m.y*.33+9.)); vec2 gs=vec2(dFdx(s1),dFdy(s1));
    float calm=mix(1.,.85,fw)*mix(1.,.6,k*fw); float amp=.125*calm/(1.+L*.0035)*mix(1.,1.55,fw*(1.-kf));
    vec3 Tx=normalize(vec3(1.,0.,0.)-Ng*Ng.x),Tz=cross(Ng,Tx); vec3 N=normalize(Ng+(Tx*g.x-Tz*g.y)*amp+Tx*(s1-.5)*mix(.12,.26,kf)*fw*b+Tx*(s2-.5)*.10*fw*b);
    if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
    float vis=sunVis(vP),nv=max(dot(N,V),0.); float F=.02+.98*pow(1.-nv,5.); F=mix(F,.045+.80*pow(1.-nv,3.2),fw*(1.-.6*k)); F*=mix(1.,.72,ss(40.,900.,L));
    vec3 R=reflect(-V,N); float below=ss(.34,-.50,R.y); R.y=sqrt(R.y*R.y+.014*fw)+.004; float rough=.085+.10*ss(20.,500.,L);
    vec3 refl=sky(normalize(R),4.6); 
    // reflexo da propria onda na base e do mar na parede
    float occ=(seg<.5?ss(8.,0.,uZw-vP.z):face*(1.-ss(.0,.34,t)))*b*ss(-.05,.6,R.z)*ss(.75,.2,R.y)*.8; vec3 body0=vec3(.012,.075,.070)*uCor;
    refl=mix(refl,body0*1.1+vec3(.022,.060,.046)*(.35+.65*vis),max(occ,below*.8));
    // corpo d'agua: espalhamento + luz atravessando a crista
    vec3 E=amb(vec3(0.,1.,0.))*1.6+ESUN*vis*.16; float rel=dot(N-Ng,normalize(SUN+vec3(0.,.6,0.)))*(1.-.65*ss(14.,60.,L)); vec3 body=vec3(.0082,.0430,.0600)*uCor*E*mix(1.,1.35,fw)*(1.+fw*clamp(rel*2.1*(1.-.7*kf),-.45,1.1));
    float thick=max(.04,(H-vP.y)*1.55+.10); float hump=seg==0.?0.:1.; if(k>.25)thick=mix(thick,.32+.5*ss(1.9,.6,t*(1.6+k*3.)),ss(.25,.7,k));
    float nsun=max(dot(normalize(mix(Ng,N,.6)),SUN),0.); body+=ESUN*vis*nsun*vec3(.0050,.0240,.0410)*uCor*(.70+.6*s1)*(1.+fw*clamp(rel*2.1*(1.-.7*kf),-.45,1.1))*mix(.55,1.25,ss(.05,.9,vP.y/H)*face);
    float fwd=pow(max(dot(-V,SUN),0.),3.); vec3 tr=exp(-thick*uAb*mix(vec3(1.15,.46,.50),vec3(1.35,.46,.56),kf)); body+=ESUN*tr*mix(vec3(.074,.116,.150),vec3(.066,.124,.146),kf)*(.30+1.05*fwd)*(face+.4*step(1.5,seg)*step(seg,2.5))*ss(.12,.75,vP.y/H)*(.62+.50*s1+.22*s2)*(1.+fw*clamp(rel*1.7*(1.-.7*kf),-.45,1.1));
    body+=vec3(.012,.040,.038)*ss(.35,.8,s2)*.15*fw*b*(vis*1.6+.5);
    if(uRas>0.&&seg<1.5){float rz=vn(vP.xz*.035)*.6+vn(vP.xz*.13+7.)*.4,ra=uRas*(1.-face*ss(.0,.5,t))*ss(470.,300.,vP.z)*(.25+1.1*ss(.30,.72,rz)); body+=ra*(E*vec3(.006,.052,.058)+ESUN*vis*vec3(.0008,.0095,.0125));} // recife raso aparece por baixo
    vec3 col=mix(body,refl,F);
    vec3 Hh=normalize(V+SUN); float sp=ggx(N,Hh,rough)*(.02+.98*pow(1.-max(dot(V,Hh),0.),5.))/max(4.*max(nv,.08)*max(dot(N,V),.12),.05)*max(dot(N,SUN),0.); float gl=vn(m*vec2(2.2,5.5)+uTime*vec2(.7,-1.1))*vn(m*vec2(4.7,9.)-uTime*vec2(1.3,.6)); sp*=mix(1.,.10+3.4*ss(.26,.52,gl),(1.-face)*ss(.0,6.,L)); col+=ESUN*min(sp,mix(6.,34.,face))*vis;
    // ---- espuma
    vec3 f1=texture(tFoam,vec2(m.x,m.y)*.115).rgb,f2=texture(tFoam,vec2(m.x*.93+3.,m.y)*.33+.37).rgb; float lo=texture(tFoam,m*.017+.2).b,lo2=texture(tFoam,m*.043+.6).b;
    float br=1.-ss(-6.,-1.,d); br*=uG*(seg<.5?0.:1.); float c=vI.x; 
    float pic=1.-ss(uT+1.,uT+10.,d),u25=t*(1.6+2.95*k); if(seg>1.5&&seg<2.5)c*=mix(.30+.5*lo2,1.,pic); c+=face*b*ss(mix(.975,.93,pic)-.10*lo2,1.,t)*mix(.75,1.,pic)*(1.-ss(.3,.6,k)); c+=face*k*(ss(.45,1.,t)*(.10+.34*ss(.45,.75,lo2))+ss(3.9,4.5,u25)*.75);
    c+=face*b*(1.-ss(uT+2.,uT+26.,d))*(.16+.30*ss(.42,.66,lo))*(1.-.95*ss(.12,.5,k));          // rendado subindo
    float db=d+4.5*ss(6.,11.,uT); c+=face*(1.-ss(-1.,4.5,db))*uG*mix(1.,ss(.10,.75,vI.x),br);                                     // bola de espuma
    if(seg<.5){float q=uZw-vP.z; c+=uG*(1.-ss(-2.,3.+uT*.5*(1.-.6*ss(6.,11.,uT)),db))*(1.-ss(1.5+3.*lo2,4.5+5.*lo2,q*mix(1.,2.6,ss(-2.,-8.,d))))*1.1; c+=uG*(1.-ss(-6.,9.,d))*(1.-ss(4.,15.,q))*.42;
      c+=.30*ss(.50,.72,lo)*(1.-ss(50.,190.,L)*.6);
      if(uPr>0.&&vP.z<62.){float z=vP.z,rl=z*.9+5.*vn(vec2(vP.x*.035,uTime*.05))-3.; float bnd=0.; for(int i=0;i<3;i++){float ph=fract(uTime*.045+float(i)*.333+.13*vn(vec2(vP.x*.012,float(i)))),zz=mix(46.,1.,ph); bnd=max(bnd,ss(5.5,0.,abs(rl-zz)*(rl>zz?.55:1.6))*ss(0.,.25,ph));} c+=bnd*.95+ss(12.,0.,rl)*.35;}
      c*=mix(1.,ss(.1,3.2+2.*lo2,uZw-vP.z),k*b*ss(-5.,-2.,d)); } // dentro do tubo a parede nao tem espuma no pe: sem esta passagem ficava um corte reto no chao
    if(seg>2.5){float w=vP.z-uZw; c+=uG*(1.-ss(-9.,2.,d))*(1.-ss(8.,60.,w))*.62; c+=.20*ss(.52,.75,lo)*(1.-ss(60.,220.,L));}
    c=clamp(c,0.,1.5);
    float f3=texture(tFoam,vec2(m.x*.9,m.y)*1.15+.7).g; float tex=f1.r*.60+f2.r*.40+f1.g*.24+(f3-.40)*.34*ss(30.,6.,L); float cov=ss(1.02-c,1.30-c*.86,tex+.30*c); cov=max(cov,ss(.72,1.05,c)*ss(.12,.52,f2.g+.35*(c-.7)));
    if(cov>.004){vec3 Nf=normalize(Ng+(Tx*(f2.g-.5)+Tz*(f1.g-.5))*.9+(Tx*(f1.b-.5)-Tz*(f2.b-.5))*1.3*max(br,.25)); float dl=max(0.,dot(Nf,SUN)*.72+.28); float back=pow(max(dot(-V,SUN),0.),4.)*.55;
    float ao=mix(.40,1.08,ss(.15,.75,f2.g*.6+f1.b*.4))*mix(1.,.45+.55*ss(.05,.8,vP.y/H),br); vec3 fc=uBr/PI*(ESUN*vis*(dl+back)+amb(Nf)*2.6)*ao; fc=mix(fc,fc*vec3(.70,.92,.93),(1.-ss(.3,.9,cov))*.6);
    float thin=clamp(cov,0.,1.)*mix(.72,.97,ss(.5,1.1,c)); col=mix(col,fc,thin);}
    // sombra do surfista
    vec4 q=uSM*vec4(vP,1.); vec3 sc=q.xyz*.5+.5; if(all(greaterThan(sc,vec3(.01)))&&all(lessThan(sc,vec3(.99)))){float s=0.; for(int i=0;i<4;i++)s+=step(texture(tSh,sc.xy+vec2(float(i&1)-.5,float(i>>1)-.5)*.004).r+.002,sc.z); col*=1.-.11*s*vis;}
    col=haze(col,vP,cameraPosition,1.15); o=vec4(col,L);
  }`;
  const xs = [-9000, -2500, -800, -300, -130, -70, -45, -32, -26]; const NX = LEVE ? 230 : 330; for (let i = 0; i <= NX; i++) { const u = i / NX; xs.push(-22 + 62 * u + 60 * u * u * u + 11000 * Math.pow(u, 9)); }
  const cs = []; for (const [s, n] of LEVE ? [[0, 34], [1, 52], [2, 8], [3, 46]] : [[0, 46], [1, 64], [2, 9], [3, 70]]) for (let j = 0; j <= n; j++) cs.push([s, s === 0 ? 1 - j / n : j / n]);
  const W = cs.length, pos = new Float32Array(xs.length * W * 3), st = new Float32Array(xs.length * W * 2), idx = new Uint32Array((xs.length - 1) * (W - 1) * 6); let a = 0, b = 0, c = 0;
  for (const x of xs) for (const q of cs) { pos[a] = x; a += 3; st[b++] = q[0]; st[b++] = q[1]; }
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < W - 1; j++) { const v = i * W + j; idx.set([v, v + 1, v + W, v + 1, v + W + 1, v + W], c); c += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('st', new THREE.BufferAttribute(st, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const mat = d => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;precision highp int;' + vs, fragmentShader: d + 'precision highp float;precision highp int;' + fs, uniforms: U, side: THREE.DoubleSide });
  const cheio = mat(''), limpo = LEVE ? mat('#define SEMCORTE\n') : cheio, m = new THREE.Mesh(g, cheio); m.frustumCulled = false;
  // Fora do tubo e longe da parede nada e recortado: sem recorte o celular descarta de graca o que esta escondido.
  m.corte = (cam, w, tubo) => { let c = tubo; if (!c && w && LEVE) { const d = w.dir * (cam.x - w.xc); for (let i = -1; i < 2 && !c; i++) { const s = Onda.shape(d + i, w); for (let t = 0; t <= 1.01 && !c; t += .05) { const [y, z] = Onda.face(d + i, t, w, s); c = Math.hypot(y - cam.y, z + w.zw - cam.z) < 1.8; } if (d < 0 && cam.y < w.H + 2 && Math.abs(cam.z - w.zw) < s.R + 4) c = true; } } m.material = c ? cheio : limpo; };
  m.aquece = f => { for (const x of [cheio, limpo]) { m.material = x; f(); } }; return m;
}
