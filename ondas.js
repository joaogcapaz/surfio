// A onda. Eixos do mundo: +x = leste, ao longo da praia (Pedra da Gavea a frente e a esquerda), +z = mar aberto, y = altura.
// Tudo aqui e no referencial da onda: d = distancia ate o ponto que quebra, no sentido da onda; t = 0 na base, 1 na crista.
// As formulas existem duas vezes, em JS (fisica) e em GLSL (imagem), e precisam continuar iguais.
// Celular: mesma imagem com contas mais baratas (luz por vertice, ruido em textura, menos passes). ?leve e ?cheio forcam.
const LEVE = /[?&]leve/.test(location.search) || !/[?&]cheio/.test(location.search) && matchMedia('(pointer:coarse)').matches;
const SUN = (() => { const e = 12 * Math.PI / 180, a = -28 * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)]; })();
const Onda = (() => {
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const PM = 1.60;
  // w: {H altura, T comprimento do tubo, g maturidade 0..1}
  function shape(d, w) {
    const k = (1 - ss(w.T * .32, w.T + 3, d)) * w.g * (.10 + .90 * ss(1.8, 5.5, w.T)), b = (1 - ss(w.T + 7, w.T + 30, d)) * ss(.35, 1, w.g);
    const H = w.H * (1 - .55 * ss(18 + w.T, 95, d)), pm = PM + k * 2.95, R = H * (1 + .34 * k) / (1 - Math.cos(Math.min(pm, 2.76)));
    return { k, b, H, R, pm, wf: 2.5 * H + 2 };
  }
  // perfil do tubo (raio 1): circulo ate 2.5 rad e, dali, o labio solto cai em parabola ate tocar a agua
  const cv = p => { const q = Math.min(p, 2.5), u = Math.max(0, p - 2.5); return [1 - Math.cos(q) + .598 * u - .74 * u * u, Math.sin(q) - .801 * u]; };
  // ponto da parede: devolve [y, z] local
  function face(d, t, w, s = shape(d, w)) {
    if (t < 0) return [0, t * (s.wf * (1 - s.b) + s.R * s.pm * s.b)];
    const c = cv(t * s.pm), st = Math.sin(Math.PI * .5 * t);
    return [s.H * st * st * (1 - s.b) + s.R * c[0] * s.b, s.wf * t * (1 - s.b) + s.R * c[1] * s.b];
  }
  const GLSL = `
  uniform vec2 uSo; uniform float uLb,uFz; uniform float uX,uDir,uCurl,uZw,uH,uT,uG,uTime,uFoamAge;
  float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
  struct Sh{float k,b,H,R,pm,wf;};
  Sh shape(float d){Sh s; s.k=(1.-ss(uT*.32,uT+3.,d))*uG*(.10+.90*ss(1.8,5.5,uT)); s.b=(1.-ss(uT+7.,uT+30.,d))*ss(.35,1.,uG);
    s.H=uH*(1.-.55*ss(18.+uT,95.,d)); s.pm=1.60+s.k*2.95; s.R=s.H*(1.+.34*s.k)/(1.-cos(min(s.pm,2.76))); s.wf=2.5*s.H+2.; return s;}
  vec4 cv(float p){float q=min(p,2.5),u=max(0.,p-2.5);vec2 T=normalize(vec2(sin(q)-1.48*u,cos(q)));return vec4(1.-cos(q)+.598*u-.74*u*u,sin(q)-.801*u,-T.y,T.x);}
  vec2 faceP(Sh s,float t){vec2 c=cv(t*s.pm).xy;float q=sin(1.5707963*t);
    return vec2(s.H*q*q*(1.-s.b)+s.R*c.x*s.b, s.wf*t*(1.-s.b)+s.R*c.y*s.b);}
  // o sol vem do lado da terra: ilumina a parede; as costas da onda e o fundo do tubo ficam na sombra
  float sunVis(vec3 P){float d=uDir*(P.x-uCurl); Sh s=shape(d); float zc=uZw+mix(s.wf,s.R*.7,s.b),dz=max(0.,P.z-zc),h=shape(d+uDir*dz*uSo.y).H;
    float v=mix(1.,ss(-.5,.4,P.y+dz*uSo.x-h*.93),ss(.0,1.2,P.z-zc)*ss(60.,20.,P.z-uZw));
    float z=P.z-uZw,r=length(vec2(P.y-s.R,z))/s.R,in1=ss(-1.05,-.85,z/s.R)*ss(1.3,1.05,z/s.R)*(P.y<s.R*.55?1.:ss(1.07,1.01,r));
    float d2=d+uDir*(z+s.R)*uSo.y; return v*(1.-.80*in1*uG*ss(.45,.95,shape(d2).k)*ss(-8.,-2.,d2));}
  `;
  return { ss, cv, shape, face, GLSL, PM };
})();
