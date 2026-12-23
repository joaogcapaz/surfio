// SURFIO: as regras. Remar, escolher a onda, dropar, surfar, e corte direto para a proxima remada.
const SURFISTAS = [
  { id: 'rafa', nome: 'Owen Riff', base: 'Regular', goofy: false, txt: 'Solto, bom de aéreo', at: { vel: 7, man: 7, tubo: 5, ar: 8, eq: 6, rem: 7, pr: 6 }, skin: [.31, .195, .145], hair: [.02, .013, .010], ly: [.66, .64, .58], sh: [.035, .075, .13], num: '07', cor: '#c8451f' },
  { id: 'nico', nome: 'Jarrah Stone', base: 'Goofy', goofy: true, txt: 'Firme, bom de tubo', at: { vel: 6, man: 6, tubo: 8, ar: 5, eq: 8, rem: 6, pr: 8 }, skin: [.185, .108, .073], hair: [.012, .009, .008], ly: [.62, .34, .07], sh: [.03, .10, .13], num: '21', cor: '#8c2413' },
  { id: 'mestre', nome: 'Big Z', base: 'Goofy', goofy: true, txt: 'O melhor em tudo', at: { vel: 9, man: 10, tubo: 10, ar: 9, eq: 10, rem: 9, pr: 10 }, skin: [.265, .158, .110], hair: [.30, .29, .27], ly: [.022, .024, .028], sh: [.035, .075, .11], num: '01', cor: '#f0b34a' }
];
// os quatro atributos do manual do World Surf Tour: agility, durability, power, technic
const ATR = [['man', 'Agilidade'], ['pr', 'Resistência'], ['eq', 'Força'], ['ar', 'Técnica']];
const V3 = THREE.Vector3, $ = s => document.querySelector(s), cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = Onda.ss, rnd = (a, b) => a + Math.random() * (b - a), fmt = x => x.toFixed(1).replace('.', ','), fmt2 = x => x.toFixed(2).replace('.', ',');
const ZM = 235, ZS = 430, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const U = {}; for (const k of ['tSky', 'tWater', 'tFoam', 'tSpray', 'tLand', 'tSh']) U[k] = { value: null }; for (const k of ['uX', 'uCurl', 'uTime', 'uFoamAge']) U[k] = { value: 0 }; Object.assign(U, { uDir: { value: 1 }, uZw: { value: ZS + 60 }, uH: { value: 2 }, uT: { value: 2 }, uCut: { value: 0 }, uG: { value: 0 }, uSM: { value: new THREE.Matrix4() } }); for (const k of ['uSun', 'uES', 'uA0', 'uA1', 'uA2', 'uA3', 'uBr', 'uCor', 'uAb']) U[k] = { value: new THREE.Vector3() }; for (const k of ['uSo', 'uRo']) U[k] = { value: new THREE.Vector2() }; for (const k of ['uLb', 'uFz', 'uRas', 'uPr', 'uRoc']) U[k] = { value: 1 };
const recId = () => 'pl-rec' + (PICO === PICOS.barra ? '' : '-' + PICO.id);
const J = { fase: 'carga', modo: 'livre', surf: SURFISTAS[0], prancha: 'pranchinha', t: 0, tf: 0, pausa: false, dano: 0, folego: 1, pranchas: 3, notas: [], rel: 0, rival: null, prio: 0, jogo: null, camp: null, fim: false, wet: 0, sub: 0, fade: 1 };
let rn, pos, cena, cam, S, spray, mar, w = null, r = null, rastro;

// ---------------------------------------------------------------- entrada
const K = { l: 0, r: 0, a: 0, b: 0, aP: 0, aS: 0, bP: 0 }, TEC = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', KeyX: 'a', Space: 'a', ArrowUp: 'a', KeyW: 'a', KeyZ: 'b', ShiftLeft: 'b', ShiftRight: 'b', ArrowDown: 'b', KeyS: 'b' };
const tecla = (k, v) => { if (v && !K[k]) { if (k === 'a') K.aP = 1; if (k === 'b') K.bP = 1; } if (!v && K[k] && k === 'a') K.aS = 1; K[k] = v; };

// ---------------------------------------------------------------- onda
function novaOnda(podeEsp) {
  const dir = Math.random() < PICO.pd ? 1 : -1, bat = J.modo === 'bateria', q = Math.random(), boa = !bat || !J.prio ? q : J.prio > 0 ? mix(.5, 1, q) : q * .5, /* com a prioridade vem a onda melhor da serie */ H = mix(...PICO.H, boa) + rnd(-.15, .15), secs = []; let t = 0;
  for (const [k, L] of (bat ? SECOES_BAT : SECOES)[PICO.id](boa, rnd)) secs.push({ k, t0: t, t1: t += L });
  const esp = false; J.esp = esp; return { esp, boa, pr: bat ? J.prio : 0, dir, H0: H, H: H * .6, T: 1, g: 0, vp: 0, c: 7, zw: ZS + rnd(12, 16), xc: J.X0 + dir * (esp ? rnd(16, 22) : -rnd(12, 16)), t: 0, secs, vida: t, fim: Math.random() < PICO.morre ? 'morre' : 'fecha', anda: false };
}
function ondaTick(dt) {
  if (!w) return; const on = w.anda;
  if (!on) { const q = w.esp ? ss(44, 30, w.zw - ZS) : ss(18, -4, w.zw - ZS); w.H = w.H0 * mix(.55, 1, ss(50, 2, w.zw - ZS)); w.g = q; w.T = mix(.5, 1.6, q); w.vp = 2.2 * q; w.c = 7.5; }
  else {
    w.t += dt; w.c = mix(w.c, PICO.c, Math.min(1, dt * .9)); const s = w.secs.find(s => w.t < s.t1); let a = s ? PICO.sec[s.k] : w.fim === 'fecha' ? { T: 30, vp: 17 } : { T: 0, vp: 2.6 }; if (s) w.sec = s.k; else w.sec = w.fim;
    const k = Math.min(1, dt * (s ? .75 : w.fim === 'fecha' ? .42 : .8)); w.T += (a.T * (s && s.k === 'tubo' ? w.H0 / 3 : 1) - w.T) * k; w.vp += (a.vp * (.86 + .05 * w.H0) - w.vp) * k; w.g += (1 - w.g) * Math.min(1, dt * 2); if (!s && w.fim === 'morre') w.H = Math.max(w.H0 * .28, w.H - w.H0 * .20 * dt); else w.H += (w.H0 - w.H) * dt; }
  // quem bombeia corre mais que a quebra: em vez de largar o surfista no ombro, a onda acelera e quebra atras dele (nao na secao final, que acaba sozinha)
  const fu = on && w.t < w.vida && J.fase === 'onda' && r.d > 0 ? ss(w.T + 6, w.T + 17, r.d) * Math.max(0, (r.ar ? r.ar.vx : r.v * Math.cos(r.h)) - w.vp) : 0; w.el = mix(w.el || 0, fu, Math.min(1, dt * 1.6));
  w.zw -= w.c * dt; w.xc += w.dir * (w.vp + w.el) * dt;
}
const D = x => w.dir * (x - w.xc);
const arcoL = s => mix(1.12 * s.wf, s.R * s.pm, s.b), crista = s => mix(1.12 * s.wf, s.R * Math.min(s.pm, 1.57), s.b);
const swell = (x, z) => { const t = J.t; return .16 * Math.sin(z * .23 + x * .045 + t * .9) + .10 * Math.sin(z * .51 - x * .12 + t * 1.35) + .055 * Math.sin(x * .83 + z * .62 - t * 1.9) + .035 * Math.sin(x * 1.7 - z * 1.3 + t * 2.6); };
// altura da agua num ponto do mundo e, na parede, o arco correspondente
function nivel(x, z) { const n = nivelLiso(x, z), l = z - w.zw, br = (1 - ss(-7, -1.5, n.d)) * w.g; if (br > 0 && l > -4) { const c = n.s.R * .75, q = (l - c) / (l < c ? 2.1 : 2.7); n.y = mix(n.y, w.H * .8 * Math.exp(n.d * .012) * Math.exp(-q * q) * (l > 6 ? 1 : .92), br); } return n; }
function nivelLiso(x, z) {
  const d = D(x), s = Onda.shape(d, w), l = z - w.zw; if (l <= 0) return { y: ss(0, 9, -l) * swell(x, z) * mix(1, .35, ss(30, 0, z)), arc: l, s, d };
  const lim = mix(s.wf, s.R, s.b); if (l < lim) { let t = l / lim; for (let i = 0; i < 5; i++) { const q = Onda.face(d, t, w, s); t = cl(t + (l - q[1]) / lim * .8, 0, mix(1, Math.min(1, 1.5 / s.pm), s.b)); } return { y: Onda.face(d, t, w, s)[0], arc: t * arcoL(s), s, d }; }
  const q = l - lim, Lb = mix(5.4, 3.3, s.b) * s.H * .72; return { y: s.H * Math.exp(-q * q / (Lb * Lb)) + ss(1, 16, q) * swell(x, z), arc: crista(s) + q, s, d, atras: true };
}
// quanto um ponto esta abaixo da agua (metros); do lado da espuma nao vale
const fundoAgua = p => { const n = nivelLiso(p.x, p.z); return n.d > -1.5 ? n.y - p.y : -1; };
const naParede = (x, arc, o = new V3()) => { const s = Onda.shape(D(x), w), q = Onda.face(D(x), arc / arcoL(s), w, s); return o.set(x, q[0], w.zw + q[1]); };
const e1 = new V3(), e2 = new V3(), eF = new V3(), eN = new V3(), eD = new V3(), eU = new V3(), P0 = new V3(), P1 = new V3(), P2 = new V3(), CIMA = new V3(0, 1, 0);

// ---------------------------------------------------------------- pontos
// variar paga extra e repetir rende menos; na bateria a nota encosta em 10, no livre ela segue subindo devagar (sem teto)
const escala = b => J.modo === 'livre' && b > 38 ? 8 + (b - 38) * .106 : 10 * (1 - Math.exp(-Math.pow(b / 26, 1.25)));
function ponto(nome, val, tipo) {
  if (!r || val < .05) return; const n = r.rep[tipo] = (r.rep[tipo] || 0) + 1, ar = tipo.startsWith('ar'), k = Object.keys(r.rep), nv = k.length - 1, ou = ar ? k.reduce((a, x) => a + (x.startsWith('ar') && x !== tipo ? r.rep[x] : 0), 0) : 0;
  const v = val * Math.max(.06, Math.pow(tipo === 'cavada' ? .5 : tipo === 'tubo' ? .6 : .65, n - 1)) * Math.pow(.82, ou) * (n === 1 ? 1 + .12 * Math.min(nv, 6) : 1); const a = escala(r.bruto); r.bruto += v; r.man++; const f = escala(r.bruto), g = f - a; r.nota = Math.max(f, r.piso || 0); if (g >= .05) feito(nome, g);
}
let mT = 0; function feito(n, g) { const e = $('#man'); if (!n) { mT = 0; e.classList.remove('on'); e.textContent = ''; return; } /* sem nome: limpa no corte para a remada */ e.innerHTML = `<b></b><i>+${fmt(g)}</i>`; e.firstChild.textContent = n; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); mT = 1.9; }
let avT = 0; function aviso(a, b = '', tempo = 1.7, manobra, nota) { if (manobra ? J.prot > J.t : (J.prot = J.t + 1.1, false)) return; $('#av b').textContent = a; $('#av i').textContent = b; const e = $('#av'); e.classList.toggle('nt', !!nota); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); avT = tempo; }

// ---------------------------------------------------------------- fases
function lineup(primeira) {
  Q.sobe(); feito(); J.fase = 'remada'; J.tf = 0; J.X0 = 0; if (J.modo === 'bateria') J.prio = Camp.prioridade(J.prio, false, J.rival.est === 'surfando'); w = novaOnda(!primeira); S.goofy = J.surf.goofy; S.prancha = J.prancha; J.sub = 0; J.folego = 1; pos.reset(); spray.clear(); rastro.zera();
  r = { X: 0, z: ZS, v: 0, h: -1.05, w: 0, rem: 0, ph: 0, y: 0, joelho: 0, roll: 0, P: new V3(0, 0, ZS), est: 1, bruto: 0, nota: 0, rep: {}, man: 0, comp: 0, pose: 'remar', ar: null, tubo: 0, bico: 0, rx: 0, air: 0 }; S.snap('remar'); J.cam = null; r.off = new V3(0, 0, 0);
  dica(primeira ? [['X', 'segure ou toque para remar; ele fica em pé sozinho'], ['← →', 'ajuste a posição']] : null); hud();
}
function dropa() {
  const n = nivel(r.X, r.z), q = n.arc / crista(n.s), d = n.d; J.fase = 'onda'; J.tf = 0; w.anda = true; if (J.modo === 'bateria') J.prio = Camp.prioridade(J.prio, true, J.rival.est === 'surfando'); r.s = n.arc; r.v = 5.4 + r.rem * 2.2; r.h = -.75; r.w = 0; r.d0 = r.X; r.est = 1; S.salto = 1;
  const tarde = q > .92 || d < -.5; if (tarde) r.est = .7; aviso(tarde ? 'Drop atrasado' : q > .32 ? 'Drop perfeito' : 'Drop', (w.dir > 0 ? 'direita' : 'esquerda') + ((w.dir > 0) === J.surf.goofy ? ', de backside' : ', de frontside')); if (!tarde && q > .32) r.bruto += .35; J.camT = 0; hud();
  r.li = J.t;
}
// a primeira partida ensina um comando por vez, no momento em que ele serve
const LICAO = () => { const s = w.dir > 0 ? '→' : '←', d = w.dir > 0 ? '←' : '→', LB = J.prancha === 'longboard'; return [
  [['toques em ' + s, 'seguram a linha'], ['← →', 'alternar ganha velocidade']], [['X + ' + s, 'na base: sobe com força'], ['X + ' + d, 'no alto: batida']],
  [['Solte tudo', 'e a pressão volta']].concat(LB ? [['X', 'sem seta: andar ao bico']] : [['Rápido e de bico para cima', 'o aéreo sai sozinho no lábio']]), [['Z', 'freia: espere o tubo e fique no fundo']]]; };
function licao() { J.li = J.li || 0; if (J.li > 3 || J.tf < .9 || r.ar) return; if (J.t < r.li) return; if (w.sec === 'tubo') { if (!J.liZ) { J.liZ = 1; dica(LICAO()[3]); r.li = J.t + 7.5; } return; } if (J.li === 3 && J.liZ) { J.li = 4; return; } dica(LICAO()[J.li++]); r.li = J.t + 7.5; }
function vaca(txt) {
  if (J.fase === 'vaca') return; J.fase = 'vaca'; J.tf = 0; S.salto = 1; r.motivo = txt; aviso(txt, '', 1.6); Som.hit(5000, 1.4, .8); J.wet = 1; const n = r.P || P0, tb = w.T > 3 && r.tubo > .3; r.nota *= .9; r.cai = { tb, p: n.clone(), v: new V3(w.dir * r.v * .55, 2.2, -w.c), g: rnd(-3, 3) }; for (let i = 0; i < 70; i++) spray.add(n.x + rnd(-.6, .6), n.y + .2, n.z + rnd(-.6, .6), w.dir * 3, rnd(1, 5), -w.c, 4, 1.1, rnd(.3, .8), .5, 1);
  J.dano = Math.min(1, J.dano + (tb ? rnd(.30, .42) : rnd(.15, .27)) * w.H0 / 3.4);
}
const pagaBico = () => { r.avB = 0; if (r.tb > .5) ponto(r.tb > 2.2 ? 'Hang ten' : 'Hang five', .7 + Math.min(r.tb, 3.4) * .62, 'bico'); r.tb = 0; }, pagaTubo = () => { const f = r.fun || 0; if (f > .5) ponto(f > 2 ? 'Tubo profundo' : 'Tubo', Math.min(f, 6) * .95 + cl(f - 6, 0, 8) * .45 + (f > 2 ? 1.5 : 0), 'tubo'); r.tubo = 0; r.fun = 0; r.tA = 0; r.t2 = 0; };
function acabou(txt) { if (J.fase !== 'onda') return; pagaBico(); pagaTubo(); J.fase = 'saida'; J.tf = 0; S.salto = 1; r.motivo = txt; aviso(fmt2(r.nota), txt, 2.6, 0, 1); }
function fechaOnda() { // corte direto para a remada
  const n = +r.nota.toFixed(2); if (J.modo === 'bateria' || r.man || n > .3) { J.notas.push(n); try { const k = recId(), b = +localStorage.getItem(k) || 0; if (n > b) localStorage.setItem(k, n.toFixed(2)); } catch (e) { } }
  J.ult = n;
  let msg = J.fase === 'vaca' ? [fmt2(n), r.motivo] : null, nt = 1;
  if (J.dano >= 1) { J.dano = 0; J.pranchas--; nt = 0; msg = ['Prancha partida', J.modo === 'livre' ? 'pegou outra' : J.pranchas > 0 ? (J.pranchas === 1 ? 'resta 1' : 'restam ' + J.pranchas) : '']; if (J.modo === 'bateria' && J.pranchas <= 0) { fimBateria('Sua última prancha partiu'); return; } }
  lineup(); J.fade = 1; if (msg) aviso(msg[0], msg[1], 2, 0, nt);
}
const melhores = a => a.slice().sort((x, y) => y - x).slice(0, 2), soma = Camp.total;
// placar, em centesimos: na frente, precisa de (total dele - minha melhor + 0,01), ou combinacao quando uma onda so nao basta
function situacao(eu, ele) { const c = x => Math.round(x * 100), d = Camp.compara(eu, ele), a = c(soma(eu)), b = c(soma(ele)), n = b - c(melhores(eu)[0] || 0) + 1; return d > 0 ? a === b ? 'Na frente no desempate' : 'Na frente por ' + fmt2((a - b) / 100) : !d ? 'Empatados' : n > 1000 ? 'Combinação: precisa de ' + fmt2((b + 1) / 100) : 'Precisa de ' + fmt2(n / 100); }
// J.jogo: a bateria do campeonato (fase, etapa, rival); sem ele e bateria avulsa contra um sorteado
function bateria() {
  const g = J.jogo, outros = Camp.IDS.filter(id => id !== J.surf.id), id = g ? g.rival : outros[Math.floor(Math.random() * outros.length)]; J.modo = 'bateria'; J.rel = Camp.TEMPO; J.pranchas = 3; J.notas = []; J.dano = 0; J.folego = 1; J.prio = 0; J.fim = false; J.tFim = 0;
  J.rival = Camp.entra(id, J.prancha, PICO.id, g ? g.fase : -1, g ? Camp.sorte(J.camp, g.etapa, g.fase, g.k) : undefined); placarNomes(); lineup(true); aviso((g ? Camp.FASES[g.fase] : Camp.AVULSA).n, 'contra ' + Camp.POR[id].nome, 2.6); Som.buzina(1);
}
// na bateria toda onda recebe nota: so correr a parede, sem manobra, ja vale ate 1,5 (nota fraca, como na regra real)
function pisoNota(dt) { if (r.d > 0 && !r.ar) { r.piso = Math.min(1.5, (r.piso || 0) + dt * .05); r.nota = Math.max(r.nota, r.piso); } }
// o relogio, o adversario e a prioridade. Depois da buzina ninguem dropa; o que estava em jogo termina (o do adversario, acelerado)
function passoBateria(dt) {
  const a = J.rel, q = J.rival; J.rel -= dt; const k = J.fim ? Math.max(1, J.corre) : 1, na = J.fase !== 'remada'; if (J.fase === 'onda') pisoNota(dt); Camp.tique(q, dt * k, -J.prio); J.prio = J.fim ? 0 : Camp.prioridade(J.prio, na, q.est === 'surfando');
  for (const [m, t] of [[5, 'Últimos 5 minutos'], [1, 'Último minuto']]) if (a > m * 60 / Camp.VEZES && J.rel <= m * 60 / Camp.VEZES) aviso(t, '', 2);
  if (a > 0 && J.rel <= 0) { Som.buzina(2); aviso('Tempo esgotado', J.fase === 'onda' ? 'esta onda ainda vale' : '', 2.2); }
  if (J.rel > 0 || J.fase !== 'remada') return;
  if (!J.fim) { J.fim = true; J.prio = 0; J.corre = Camp.falta(q) / 3.5; J.tFim = J.t + 1.6; dica(null); }
  if (q.est !== 'fora') J.tFim = J.t + 1.6; else if (J.t > J.tFim) fimBateria();
}
function fimBateria(txt) {
  if (J.fase === 'fim') return; J.fase = 'fim'; const q = J.rival, g = J.jogo; if (txt && J.rel > 0) Som.buzina(2); /* depois do zero ela ja tocou */ Camp.termina(q); let v = Camp.compara(J.notas, q.notas) > 0; if (g) { v = Camp.fecha(J.camp, J.notas, q.notas); J.gravou = Camp.salva(J.camp); } fimTela(v, txt);
}

// ---------------------------------------------------------------- passo da remada
function passoRemada(dt) {
  const A = J.surf.at, LB = J.prancha === 'longboard', lr = K.l - K.r; /* a camera olha para o mar: direita da tela = -x */ r.joelho = Math.max(0, r.joelho - dt); if (K.bP && r.joelho <= 0) { r.joelho = 1.5; Som.hit(1400, .8, .3); }
  r.br = Math.max(0, (r.br || 0) - dt); if (K.aP) r.br = .30; const rem = (K.a || r.br > 0 || r.leva && r.rem > .3) && r.joelho <= 0; /* cada toque e uma bracada; levado pela onda, nao precisa mais remar */ r.rem = cl(r.rem + (rem ? .85 + A.rem * .04 + (LB ? .35 : 0) : -.9) * dt, 0, 1); J.folego = cl(J.folego + .5 * dt, 0, 1); r.ph += dt * (rem ? 1 : 0); r.X += lr * (1.5 + A.rem * .12) * dt; r.z -= r.rem * .5 * dt; if (r.z < ZS - 4 && w.zw > r.z) r.z = ZS - 4; if (r.leva) r.z -= w.c * (.52 + .33 * r.rem) * dt; else if (w.zw < r.z - 12) r.z += (ZS - r.z) * Math.min(1, dt * .8);
  const n = nivel(r.X, r.z), q = n.arc / crista(n.s), cr = !n.atras && n.arc > 0; r.y = n.y; r.q = cr ? q : 0; r.pode = !J.fim && cr && q > (LB ? .04 : .10) && r.rem > (LB ? .25 : .45) && n.d > -1 && n.d < 24;
  r.leva = !J.fim && cr && q > .02 && r.rem > (LB ? .2 : .3) && n.d > -1 && n.d < 24; if (r.pode) { r.qa = q; if (K.aP && q > .32 || q > .5) return dropa(); } else if (n.atras && r.qa > .3 && K.a && !J.fim) { r.z = w.zw + mix(n.s.wf, n.s.R, n.s.b) * .97; return dropa(); } if (!cr) r.qa = 0;
  // espuma pega quem esta atras do pico
  if (cr && q > .3 && n.d < -1.5 && w.g > .6 && !r.bateu) { r.bateu = 1; if (r.joelho > 0) aviso('Joelhinho', 'passou por baixo'); else { J.wet = 1; J.dano = Math.min(.95, J.dano + .1); aviso('A espuma te pegou', 'joelhinho com ' + (toque ? 'B' : 'Z')); Som.hit(4000, 1.2, .7); r.sac = 1; } }
  r.sac = Math.max(0, (r.sac || 0) - dt * .8);
  r.X = cl(r.X, -80, 80); if (r.z - w.zw > 20) { J.X0 = r.X; w = novaOnda(); r.bateu = 0; }
  // corpo
  e1.set(w.dir * .5, 0, -.87).normalize(); const f = .5, a = nivel(r.X + e1.x * f, r.z + e1.z * f).y, b = nivel(r.X - e1.x * f, r.z - e1.z * f).y; eF.set(e1.x, cl((a - b), -1.2, 1.2), e1.z).normalize(); if (r.joelho > 0) eF.y -= Math.sin((1.5 - r.joelho) / 1.5 * Math.PI) * .5, eF.normalize();
  eD.crossVectors(eF, CIMA).normalize(); eN.crossVectors(eD, eF).normalize(); const fundo = r.joelho > 0 ? Math.sin((1.5 - r.joelho) / 1.5 * Math.PI) * .8 : 0; P0.set(r.X, r.y + .035 - fundo, r.z); r.P = (r.P || new V3()).copy(P0);
  S.update(dt, r.joelho > 0 ? 'remar' : 'remar', 9, P0, eF, eN, eN, J.t, { rema: r.ph + .001, remaK: r.remK = mix(r.remK || 0, rem ? 1 : 0, Math.min(1, dt * 5)), wob: r.sac * 2 });
  if (rem && Math.random() < dt * 9) { const sd = Math.random() < .5 ? 1 : -1; spray.add(r.X + eF.x * .4 + eD.x * .36 * sd, r.y + .05, r.z + eF.z * .4 + eD.z * .36 * sd, 0, 1.1, .4, .8, .45, .10, .5, 1); }
}

// ---------------------------------------------------------------- passo da onda
// Medido na gravacao do original: sem comando o bico cai (a linha se segura com toques); A gasta 30% da pressao por segundo,
// soltar devolve 50%, no ar nao gasta; o aereo sai sozinho pela velocidade no labio. Giro no limite do dono: seta 78 a 90, X + seta ate 335 graus/s.
const volta = h => Math.atan2(Math.sin(h), Math.cos(h));
function passoOnda(dt) {
  const A = J.surf.at, LB = J.prancha === 'longboard', dir = w.dir, up = (K.r - K.l) * dir, costas = (dir > 0) === J.surf.goofy, sh = Onda.shape(D(r.X), w), d = D(r.X), ST = crista(sh); r.d = d;
  const at = x => 1 + (x - 6) * .06; r.quieto = up || K.a ? 0 : (r.quieto || 0) + dt; if (!K.a || up && J.tf > .5) r.solto = 1; const A1 = K.a && r.solto;
  if (J.folego <= 0) r.seco = 1; if (r.seco && !K.a && J.folego > .1) r.seco = 0; const rap = A1 && up && !r.seco ? 1 : 0;
  J.folego = cl(J.folego + (r.ar && K.a ? 0 : A1 && !r.seco && (up || !LB) ? -.30 : K.a ? 0 : .35 + A.pr * .025) * dt, 0, 1); r.tx = rap ? (r.tx || 0) + dt : 0;
  if (r.ar) return passoAr(dt, up, at, rap);
  const p0 = naParede(r.X, r.s, P0), p1 = naParede(r.X, r.s + .15, P1), p2 = naParede(r.X + .15, r.s, P2); e2.subVectors(p1, p0).normalize(); e1.subVectors(p2, p0).normalize(); const inc = cl(e2.y, 0, 1), tubando = sh.k > .52 && w.T > 3 && d > -.5;
  // giro livre
  const bico = r.bico > .4, y0 = r.s / ST, re = Math.abs(r.dh || 0) > .3, taxa = (rap ? 3.3 * at(A.man) * cl(r.v / 6.2, .6, 1.12) : (2.90 + A.man * .02) * cl(r.v / 5, .75, 1)) * (costas ? .95 : 1) * (LB ? (rap ? .80 : .78) : 1) * (bico ? .35 : 1) * (tubando && !rap ? .74 : 1) * ss(.3, .8, J.tf);
  // a queda do bico e sempre menor que a seta; com a seta de subida apertada a borda segura e ela cai pela metade
  r.seg = up && up === r.segU ? (r.seg || 0) + dt : 0; r.segU = up; const macio = rap ? 1 : .52 + .48 * ss(.06, .17, r.seg); // toque curto e macio, seta segurada vira cheio
  r.w += (up * taxa * macio - r.w) * Math.min(1, dt * (up ? (LB ? 6 : 10) : 15)); let cai = -Math.cos(r.h) * (1.03 + .22 * cl(y0, 0, 1)) * (LB ? .84 : 1) * cl(inc / .5, .45, 1) * (tubando ? .6 : 1) * (rap || y0 > .97 && up ? .35 : up > 0 ? .32 : A1 && !LB ? .6 : 1) * ss(.2, .8, J.tf);
  const teto = Math.max(rap ? 4.6 : 3.2, Math.abs(r.w)); cai = cl(r.w + cai, -teto, teto) - r.w; r.h = volta(r.h + (re && rap ? cai : r.w + cai) * dt);
  const sn = Math.sin(r.h), cs = Math.cos(r.h);
  if (LB) { r.bico = cl(r.bico + (A1 && !up ? 1.15 : -1.5) * dt, 0, 1); if (r.bico > .97) { r.tb = (r.tb || 0) + dt; r.est -= dt * (r.tb > .8 ? .42 - A.eq * .024 : 0); if (r.est < .5 && !r.avB) { r.avB = 1; aviso('Volte do bico', 'solte ' + (toque ? 'A' : 'X'), 1.2); } } else pagaBico(); }
  if (rap && up > 0) r.imp = 1; else if (sn < -.1) r.imp = 0; /* o embalo da cavada vale a subida inteira ate o labio */ r.comp = cl((r.comp || 0) + (A1 ? 4 : -5) * dt, 0, 1);
  // bombear: alternar as setas carrega o embalo; cada virada com arco de verdade soma, e ele escoa em cerca de 2 s
  r.boT = (r.boT || 0) + dt; r.boA = (r.boA || 0) + r.w * dt; if (up && up !== r.boU) { const arco = Math.abs(r.boA); if (r.boU && !rap && r.boT > .16 && r.boT < 1.9 && arco > .22) { const g = cl(arco / .9, .25, 1); r.bo = Math.min(1, (r.bo || 0) + .5 * g); if (!K.b && d > 0 && !tubando) { r.v += 1.0 * g * (1 - ss(13.2, 16, r.v)); r.em = 1; } } r.boU = up; r.boT = 0; r.boA = 0; } r.bo = Math.max(0, (r.bo || 0) - dt * (r.boT > 1.9 || K.b ? 1.1 : .30));
  // velocidade
  const pk = Math.exp(-Math.pow((d - w.T - 3) / 11, 2)) * cl(w.H / 1.9, .3, 1.15); let ac = -9.8 * .66 * inc * sn + (pk * 4.3 * (1 - .6 * ss(-.1, -.9, y0)) + .4) * (tubando ? 1.12 + (d < 2 ? .25 : 0) : at(A.vel)) * (r.bico > .5 ? .72 : 1) * (.66 + .16 * cs + .36 * Math.abs(sn)) - (LB ? .038 : .042) * r.v * r.v - Math.abs(r.w) * r.v * (rap ? .020 : .012); if (sn < 0) ac -= 9.8 * .30 * inc * sn; if (K.b && !(tubando && up < 0)) ac -= 7 + pk * 1.6 + r.v * .2 + (tubando ? 5 : 0); if (!K.b && !rap && d > 0) ac += r.bo * (1 - .3 * ss(w.T + 14, w.T + 30, d)) * (7.2 * at(A.vel) * (LB ? .9 : 1) + 9.8 * .66 * inc * Math.max(0, sn) * .8) * (1 - .85 * ss(13, 16, r.v)) * (tubando ? .35 : 1) * ss(-3.2, -.8, r.s); if (rap) ac -= .6 + 4.2 * ss(.35, 1, r.tx) - (y0 < .45 && up > 0 && r.tx < .5 ? 2.4 : 0); else if (A1 && !LB) ac -= 1.2; if (d < -1) ac += r.v < w.vp + 1.8 ? 2 : -1.2; if (!K.b && d < w.T + 22) ac += Math.max(0, 5.4 - r.v) * 1.5 * cl(w.H / 1.8, .2, 1);
  r.v = cl(r.v + ac * dt, 1.4, 17);
  // no raso em frente a onda, quem perde velocidade e alcancado e levantado por ela
  const raso = ss(.30 * ST, -1.6, r.s) * 3.6 * cl(1.25 - r.v / 9, .2, 1); r.s += (r.v * sn + pk * .5 - inc * .7 + raso) * dt; r.X += dir * (r.v * cs + 1.4 * ss(4, 0, d) + ss(-1, -7, d) * w.vp * .62 * (1 - ss(5, 8, r.quieto))) * dt; r.s = Math.max(r.s, -5);
  // labio
  if (r.s >= ST) { const vy = r.v * sn, sair = w.t > w.vida - 2; if (sn > .35 && vy > (LB ? 5.4 : 3.5) + (r.imp ? 0 : 2.4) && d > -3 && !tubando && !re && up >= 0) { decola(vy, at); passoAr(0, up, at, rap); return; } /* desenha ja neste quadro: sem isso a onda avanca e engole a prancha por 1 quadro */
    r.s = ST; if (up > 0 && sn > .1 && cs > -.25) r.sai = (r.sai || 0) + dt; if (!sair && r.sai > .35 && !(r.avS > J.t)) { r.avS = J.t + 4; aviso('Vai sair por trás', 'solte ' + (dir > 0 ? '→' : '←') + ' para ficar', 1.1); } if (r.sai > (sair ? .2 : 1.5)) return acabou(sair && w.fim === 'fecha' ? 'Saiu na hora certa' : 'Saiu por trás'); if (sn > 0) { const lado = up < 0 ? -1 : up > 0 && r.sai < .5 ? 0 : cs > 0 ? -1 : 1; r.h = volta(r.h + lado * (rap ? 2.6 : Math.max(0, 1.54 - lado * (r.w + cai))) * Math.min(1, .35 + sn) * dt); r.v -= dt * 2.2 * sn; if (r.v < 3.2) r.s -= (3.4 - r.v) * 1.1 * dt; } } else if (r.s < ST * .9) r.sai = 0;
  // floater: correr em cima da crista ou da espuma
  if (r.s > ST * .93 && Math.abs(sn) < .6) r.fl = (r.fl || 0) + r.v * dt; else if (r.s < ST * .86) { if (r.fl > 4 && r.flE) ponto(r.fl > 11 ? 'Floater longo' : 'Floater', Math.min(r.fl, 24) * .13 * cl(r.v / 9, .5, 1.2), 'floater'); r.fl = 0; r.flE = 0; } if (r.fl > 0 && d < w.T + 2.5) r.flE = 1;
  // tubo
  if (w.sec === 'tubo' && w.avT !== w.secs.find(s => w.t < s.t1)) { w.avT = w.secs.find(s => w.t < s.t1); if (d > w.T * .5 && r.bico < .3) aviso('Tubo vindo', 'segure ' + (toque ? 'B' : 'Z') + ' para esperar', 1.5); }
  if (tubando) { r.tubo += dt; r.fun = (r.fun || 0) + dt * ss(w.T * .6, w.T * .36, d); if (r.fun > 2 && !r.t2) { r.t2 = 1; aviso('Tubo profundo', 'saia em pé', 1.1); } const alto = r.s / (sh.R * 1.35); r.est -= dt * (.02 + (costas ? .015 : 0) + Math.max(0, alto - .92) * .8 + (r.s < -.8 ? .15 : 0) + (d < .3 ? .11 : 0) + (cs < -.2 ? .18 : 0)) * (1.72 - A.eq * .125); r.frT = K.b ? (r.frT || 0) + dt : 0; if (K.b && r.tubo > .3 && d < 1.8 && !(r.avF > J.t)) { r.avF = J.t + 3; aviso('Fundo demais', 'solte ' + (toque ? 'B' : 'Z') + ' e acelere', 1.1); } if (r.tubo > .6 && !r.tA) { r.tA = 1; aviso('Entubou', '', 1.2); } if (r.est < .6 && !(r.avT > J.t)) { r.avT = J.t + 2; const a = dir > 0 ? '→' : '←', b = dir > 0 ? '←' : '→'; aviso(alto > .92 ? 'Alto demais' : d < .3 ? 'Fundo demais' : 'Segure a linha', alto > .92 ? 'desça ' + b : d < .3 ? 'solte tudo e acelere' : 'toques em ' + a, 1.1); } }
  else { if (r.tubo > .8 && d <= -.5 && w.T > 3 && K.b && r.frT > .5) { /* so quem segura o freio ate ser engolido */ r.est -= 1.35 - A.eq * .05; if (r.est <= 0) return vaca('O tubo fechou'); } if (r.tubo > 0) pagaTubo(); }
  // a espuma empurra e balanca, mas nao derruba (como no original): quem para de tocar fica para tras e perde a onda
  if (!tubando && d < -4) r.est = Math.max(Math.min(r.est, .3 + A.eq * .025), r.est - dt * .13); else r.est = Math.min(1, r.est + dt * (tubando ? .06 : r.bico > .97 ? 0 : .35)); if (r.est <= 0) return vaca(r.bico > .9 ? 'Ficou demais no bico' : tubando ? 'O tubo fechou' : 'O lábio te derrubou'); if (d < -30) return acabou('A onda passou');
  // manobras
  const sw = Math.sign(r.w), gi = Math.abs(r.w); if (!re && (rap || r.mv) && gi > 1.65) { if (!r.mv || r.mv.s !== sw) { fechaMan(at, LB); r.mv = { s: sw, top: 0, bot: 9, v: r.v, q: 0, dh: 0, tras: 0, d0: d, vt: 0, f: J.folego }; } const m = r.mv; m.top = Math.max(m.top, y0); m.bot = Math.min(m.bot, y0); m.vt = Math.max(m.vt, cs > -.5 ? sn : 0); m.dh += gi * dt; m.v = Math.max(m.v, r.v); if (rap) m.q += dt; if (cs < -.2) m.tras = 1; } else fechaMan(at, LB);
  // o cutback so conta com o arco inteiro: virar forte para tras, voltar ate perto da espuma e retomar a linha sem parar
  if (r.cb) { const c = r.cb; c.t += dt; c.dm = Math.min(c.dm, d); if (K.b || r.v < 3) c.mal = 1; if (c.t > .3 && cs > .45) { if (!c.mal && c.ida) ponto(c.dm < 5 ? 'Cutback completo' : 'Cutback', c.q * (c.dm < 5 ? 1.7 : 1.2), 'cutback'); r.cb = null; } else if (c.t > 4.5) r.cb = null; else if (cs < -.2) c.ida = 1; }
  // de re depois do aereo: desliza de costas e volta; com X + seta volta girando forte e vale reverse
  if (r.dh) { r.re = (r.re || 0) + dt; const a = Math.abs(r.dh); if (re && rap) { r.reX = 1; r.dh = volta(r.dh + r.w * dt); } else if (!re) r.dh *= Math.exp(-dt * 8); else if (r.re > .9) r.dh -= Math.sign(r.dh) * Math.min(a, 2.4 * dt); if (Math.abs(r.dh) <= .3 && a > .3 && r.reX && r.re0) ponto('Reverse', .9, 'reverse'); if (Math.abs(r.dh) < .01) r.dh = 0; } else r.re = r.reX = 0;
  if (w.fim === 'fecha' && !w.avisou && w.t > w.vida - 1.9) { w.avisou = 1; aviso('Vai fechar', 'saia por cima ' + (dir > 0 ? '→' : '←'), 2.2); }
  licao(); if (up || K.a || K.b) r.ocio = 0; else if ((r.ocio = (r.ocio || 0) + dt) > 2.4 && J.li > 3) { r.ocio = -9; dica([['toques em ' + (dir > 0 ? '→' : '←'), 'seguram a linha'], ['← →', 'alternar ganha velocidade']]); }
  // fim da onda
  if (r.v < 2 && !K.b || d > w.T + 42) r.par = (r.par || 0) + dt; else r.par = 0; if (r.par > 2.2) return acabou(w.sec === 'morre' || w.t > w.vida ? 'A onda acabou' : d > w.T + 6 ? 'Ficou no ombro, sem força' : 'Perdeu velocidade');
  if (d > w.T + 18 && w.t < w.vida && cs > 0 && !(r.omb > J.t) && r.bico < .3) { r.omb = J.t + 9; aviso('Volte para o pico', 'vire ' + (dir > 0 ? '←' : '→'), 1.4); } if (w.sec === 'morre' && w.H < w.H0 * .34) return acabou('A onda acabou'); if (w.t > w.vida + 9 || w.zw < PICO.zfim) return acabou(PICO.raso ? 'Chegou no raso' : 'Chegou na areia');
  // corpo e prancha
  e2.addScaledVector(e1, -e2.dot(e1)).normalize(); eN.crossVectors(e2, e1).normalize(); const hv = r.h + (r.dh || 0); eF.copy(e1).multiplyScalar(dir * Math.cos(hv)).addScaledVector(e2, Math.sin(hv)).normalize(); const la = cl(r.w * r.v * .034 * dir, -.95, .95); r.roll = mix(r.roll, la, Math.min(1, dt * 10)); eD.crossVectors(eF, eN).normalize(); const N0 = P1.copy(eN); eN.addScaledVector(eD, Math.tan(cl(r.roll, -.95, .95)) * .75).normalize(); if (r.nK > .02) { r.nK *= Math.exp(-dt * 10); eN.lerp(r.nA, r.nK); eN.addScaledVector(eF, -eN.dot(eF)).normalize(); }
  eU.copy(CIMA).multiplyScalar(.9).addScaledVector(N0, .34).addScaledVector(eD, r.roll * .7).normalize(); naParede(r.X, r.s, P0).addScaledVector(N0, .045); r.P = (r.P || new V3()).copy(P0);
  let pose = 'base'; const aw = Math.abs(r.w), fo = rap ? 2.2 : 3.9; if (J.tf < .5) pose = 'subir'; else if (tubando) pose = costas ? 'tuboC' : 'tubo'; else if (r.bico > .85) pose = 'hang'; else if (r.bico > .25) pose = 'cruza'; else if (r.w > fo) pose = r.s / ST > .8 ? 'batida' : 'cavada'; else if (r.w < -fo) pose = K.b || rap && r.w < -3.5 ? 'layback' : r.s / ST > .8 ? 'batida' : 'rasga'; else if (r.comp > .3 || K.b) pose = 'agacha';
  S.update(dt, pose, aw > 1.1 ? 12 : 9, P0, eF, eN, eU, J.t, { comp: r.comp * .6 + (r.bo || 0) * .9 * ss(.5, -.6, r.h), wob: 1 - r.est, costas: costas ? { base: 1, agacha: .8, cavada: .35, batida: .3 }[pose] || 0 : 0, rema: J.tf < .5 ? r.ph + .001 : 0, remaK: r.remK = (r.remK || 0) * Math.exp(-dt * 9), fundo: tubando ? null : fundoAgua });
  rastro.poe(r.X - eF.x * .7, w.zw + r.s - Math.sin(r.h) * .7, .10 + aw * .035, .16 + aw * .06);
  // agua jogada pela borda: leque para fora da curva, grande nas viradas rapidas e no labio
  const sp = aw * r.v, topo = r.s / ST > .78 ? 1.5 : 1; if (sp > 7) { const n = Math.min(34, sp * dt * 30 * topo * (rap && aw > 2.2 ? 1 : .25)), lado = -Math.sign(r.w) * dir; for (let i = 0; i < n; i++) { const k = rnd(-.85, .0), f = rnd(.3, 1), q = Math.min(sp, 46); spray.add(P0.x + eF.x * k + eD.x * lado * .2, P0.y + .05, P0.z + eF.z * k, eF.x * r.v * .30 + eD.x * lado * q * .17 * f, Math.max(.3, eF.y * r.v * .2 + eD.y * lado * q * .15 * f + q * .055 * f * topo), eF.z * r.v * .2 + eD.z * lado * q * .10 * f - w.c + N0.z * q * .05, 1.1, .85, mix(.07, .34, f * Math.random()), .6, 1); } } else if (Math.random() < dt * 50) spray.add(P0.x - eF.x * .8, P0.y + .02, P0.z - eF.z * .8, eF.x * 2, 1.1, -w.c, .8, .4, .12, .4, 1);
  r.sp = Math.min(sp, 44);
}
function fechaMan(at, LB) {
  const m = r.mv; if (!m) return; r.mv = null; if (m.q < .12) return;
  // quanto gira, com que velocidade e com quanta pressao; perto do pico vale mais; segurar X demais tira a forca
  const q = Math.min(m.dh, 3.4) * .30 * (m.v / 8) * (LB ? 1.45 : 1) * (.7 + .5 * m.f) * (1.1 - .5 * ss(w.T + 6, w.T + 22, m.d0)) * (1 - .4 * ss(.8, 1.8, m.q));
  if (m.s < 0) {
    if (m.top > .84 && m.dh > 1.1 && m.vt > .35) { // batida: quanto mais alto e mais de pe, melhor; no pe do labio que cai, sem velocidade, desequilibra
      ponto(m.vt > .93 ? 'Batida vertical' : m.f > .8 ? 'Batida com rabeta' : 'Batida', q * 1.45 * (.45 + .6 * m.vt) * (.55 + .5 * ss(.82, 1, m.top)), m.vt > .93 ? 'batidaV' : 'batida'); Som.hit(6000, .5, .35);
      if (m.d0 < 1.2 && m.v < 6.5) { r.est -= .75 - J.surf.at.eq * .05; aviso('Embaixo do lábio', 'bata com mais velocidade', 1.2); }
    } else if (m.tras && m.dh > 2.09) r.cb = { t: 0, q: q * 1.1, dm: 99 }; else if (m.top > .45 && m.dh > 1.2) ponto(m.q > .3 ? 'Rasgada forte' : 'Rasgada', q, 'rasgada');
  } else if (m.top > .86 && m.tras && m.dh > 1.5) { ponto('Reverse no lábio', q * 1.2, 'reverse'); Som.hit(6000, .5, .35); } else if (m.bot < .4 && m.dh > 1.2) ponto('Cavada', .18 + (m.q > .25 ? .12 : 0), 'cavada');
}
// o aereo nasce da entrada: inclinado gira para a base, de pe vira alley-oop para o outro lado; grab e nome saem da velocidade e da Tecnica
function decola(vy, at) {
  const alto = r.h > 1.30, s = alto ? 1 : -1, tec = J.surf.at.ar + (J.comb ? 1 : 0), f = vy > 7.4 ? 2 : vy > 5.8 ? 1 : 0, vz = Math.min(5.3, vy * .46 + .9);
  const [nome, pose] = alto ? (f > 1 && tec > 7 && r.h < 1.75 ? ['Rodeo', 'grab'] : r.h > 1.75 && tec > 5 ? ['Kerrupt', 'slob'] : f ? ['Alley-oop com grab', 'slob'] : ['Alley-oop', 'ar']) : f > 1 && r.h < .95 && tec > 6 ? ['Superman', 'superman'] : f > 1 && tec > 5 ? ['Sushi roll', 'slob'] : f ? ['Aéreo com grab', 'grab'] : ['Aéreo', 'ar'];
  r.ar = { vy: vz, vx: Math.max(r.v * Math.cos(r.h), -1) * .7 + Math.min(w.vp, 6) * .45, giro: 0, wg: r.w * .35 + s * 1.2, s, h0: r.h, t: 0, g: 0, alt: 0, topo: 0, nome, pose, T: (vz + Math.sqrt(vz * vz + 26)) / 9.8, vira: nome === 'Rodeo' };
  naParede(r.X, r.s, P0); r.ar.p = P0.clone(); r.ar.zl = P0.z - w.zw; r.comp = 0; r.sai = 0; r.fl = 0; r.cb = null; r.dh = 0; S.salto = 1; fechaMan(at, false); Som.hit(7000, .35, .3); for (let i = 0; i < 70; i++) { const f = Math.random(); spray.add(P0.x + rnd(-.6, .4) * w.dir, P0.y + rnd(-.2, .1), P0.z + rnd(-.3, .3), w.dir * (r.ar.vx * .6 + rnd(-1, 1)), r.ar.vy * mix(.3, 1.05, f), -w.c + rnd(-.4, .8), 1, 1.1, rnd(.1, .34), .6, 1); }
}
// a seta a favor acelera o giro, contra segura (sem inverter); X puxa a prancha para dentro da onda
function passoAr(dt, up, at, rap) {
  const a = r.ar, A = J.surf.at; a.t += dt; a.vy -= 9.8 * dt; a.p.x += w.dir * a.vx * dt; a.p.y += a.vy * dt; a.zl -= (K.a ? .15 : .9) * dt; a.p.z = w.zw + a.zl; const f = up * a.s, alvo = a.s * (2.2 + (f > 0 ? (rap ? 3.3 : 1.9) : f < 0 ? -.8 : 0)) * at(A.ar); a.wg += (alvo - a.wg) * Math.min(1, dt * 6); if (a.t > a.T * .45 && a.t < a.T) { const e = volta(2 * (a.h0 + a.giro + a.wg * (a.T - a.t) + .5)) / 2; a.wg -= cl(e * 5, -5, 5) * dt; } /* na descida ele procura o pouso: de frente ou de re */ a.giro += a.wg * dt; r.h = volta(a.h0 + a.giro); if (K.b) a.g += dt; r.X = a.p.x; const n = nivel(a.p.x, a.p.z), alt = a.p.y - n.y; a.alt = Math.max(a.alt, alt); a.topo = Math.max(a.topo, a.p.y); r.d = n.d; const h = r.h;
  eF.set(w.dir * Math.cos(h), Math.sin(h) * .82, Math.sin(h) * .57).normalize(); const ab = ss(.0, -4, a.vy); e1.set(0, mix(.57, .92, ab), -mix(.82, .4, ab)); eN.copy(e1).addScaledVector(eF, -e1.dot(eF)).normalize(); if (a.vira) eN.applyAxisAngle(eF, a.s * 6.283 * ss(.12, .82, a.t / a.T)); P0.copy(a.p); r.P.copy(P0); eU.copy(eN).lerp(CIMA, a.vira ? .1 : .45).normalize();
  S.update(dt, a.t > .12 && a.t < a.T * .72 ? (a.pose === 'ar' && a.g > .12 ? (a.s > 0 ? 'slob' : 'grab') : a.pose) : 'ar', 11, P0, eF, eN, eU, J.t, {}); r.roll = 0; r.sp = 0; r.est = Math.min(1, r.est + dt * .2); if (Math.random() < dt * 60) spray.add(P0.x - eF.x * .7, P0.y - eF.y * .6, P0.z, w.dir * a.vx * .5, a.vy * .3, -w.c, 1, .6, .1, .5, 1);
  if (a.vy < 0 && alt < .06) {
    // pouso: na parede, na espuma e de re, segue em pe. Cair na base vindo de alto gasta a prancha; com X apertado e o bico para cima, derruba
    const ST = crista(n.s); r.ar = null; S.salto = 1; r.s = cl(n.arc, -5, ST * .97); const giro = Math.abs(a.giro) * 57.3, nariz = Math.max(0, Math.sin(h)), queda = a.topo - n.y, chapa = n.d > 0 && n.arc < ST * .42 && queda > 3.2; Som.hit(3500, .5, .5); for (let i = 0; i < 46; i++) spray.add(P0.x + rnd(-.7, .7), P0.y, P0.z + rnd(-.6, .6), w.dir * a.vx * .5 + rnd(-1.5, 1.5), rnd(1, 4.2), -w.c, 3, .8, rnd(.1, .4), .55, 1);
    if (chapa) { J.dano = Math.min(1, J.dano + .06 + .05 * (queda - 3.2)); aviso('Pouso chapado', (toque ? 'A' : 'X') + ' no ar puxa para a parede', 1.4); } J.pouso = { h, nariz, queda, chapa, giro, d: n.d, arc: n.arc / ST, t: a.t, alt: a.alt, x: !!K.a };
    if (K.a && (nariz > .55 + A.eq * .03 || chapa && queda > 4.6 + A.eq * .12)) return vaca('Solte o ' + (toque ? 'A' : 'X') + ' antes do pouso'); if (J.dano >= 1) return vaca('A prancha partiu');
    const rumo = -.5, dif = volta(h - rumo); if (Math.abs(dif) < 1.3) { r.h = h; r.dh = 0; } else { r.h = rumo; r.dh = dif; } r.re = 0; r.reX = 0; r.re0 = Math.abs(dif) > 2; r.w = rap ? up * 2.6 : a.wg * .3; r.v = Math.max(4.8, r.v * (.94 - .25 * nariz)); r.est = Math.max(.4, 1 - nariz * .5 - (chapa ? .3 : 0)); r.nA = eN.clone(); r.nK = 1; r.mv = null;
    const grab = a.pose === 'ar' && a.g > .25; ponto(a.nome + (grab ? ' com grab' : '') + (giro > 470 ? ' 540' : giro > 290 ? ' 360' : ''), (.55 + a.alt * .55 + giro / 320 + (a.pose !== 'ar' || grab ? .35 : 0) + (a.vira ? .5 : 0)) * (1 - .4 * nariz), 'ar' + a.nome);
  }
}
function passoVaca(dt) {
  const c = r.cai; r.v *= Math.exp(-dt * 2.2); c.v.y -= 9 * dt; c.p.addScaledVector(c.v, dt); const n = nivel(c.p.x, c.p.z); if (c.p.y < n.y - .3) { c.v.multiplyScalar(1 - dt * 3); c.v.y += 13 * dt; } r.X = c.p.x; const g = J.tf * c.g * 1.6; eF.set(w.dir * Math.cos(g), Math.sin(g * .7) * .8, Math.sin(g)).normalize(); e1.set(Math.sin(g * .6) * .5, 1, -.3).normalize(); eD.crossVectors(eF, e1).normalize(); eN.crossVectors(eD, eF); P0.copy(c.p); r.P.copy(P0); r.brd = r.brd || new THREE.Matrix4(); const q = Math.min(1.6, J.tf * 2.2); r.brd.makeRotationZ(-q * .9).setPosition(-q * .7, q * .45, q * .35);
  S.update(dt, 'cai', 7, P0, eF, eN, eN, J.t, { brd: r.brd, wob: 1 }); J.sub = ss(c.tb ? .10 : .75, c.tb ? .30 : .92, J.tf) * /* no tubo o labio cai em cima: a tela mergulha logo, senao a camera atravessa a cortina d'agua */ (1 - ss(1.2, 1.36, J.tf)); J.fade = ss(1.12, 1.36, J.tf); r.sp = 0; if (J.tf > 1.4) fechaOnda();
}
function passoSaida(dt) { // passa por cima da onda ou desacelera e corta
  r.v = Math.max(1.2, r.v - 4 * dt); const tr = r.motivo.startsWith('Saiu'); r.X += w.dir * r.v * .5 * dt; if (r.zs === undefined) { r.zs = r.P.z; r.ys = r.P.y; r.vy = 2.6; } r.zs += tr ? 1.6 * dt : -w.c * .55 * dt; const n = nivel(r.X, r.zs); r.vy -= 9 * dt; r.ys = Math.max(Math.min(n.y, r.ys + 7 * dt), r.ys + r.vy * dt); if (r.ys <= n.y) r.vy = 0; if (!tr) r.ys = mix(r.ys, n.y, Math.min(1, dt * 8)); P0.set(r.X, r.ys + .04, r.zs); r.P.copy(P0); eF.set(w.dir * .9, 0, tr ? .4 : -.4).normalize(); eD.crossVectors(eF, CIMA).normalize(); S.update(dt, 'agacha', 5, P0, eF, CIMA, CIMA, J.t, {}); r.sp = 0; J.fade = ss(1.05, 1.35, J.tf); if (J.tf > 1.4) fechaOnda();
}

// ---------------------------------------------------------------- espuma e nevoa da onda
function ambienteOnda(dt) {
  if (!w || w.g < .3) return; const n = (k) => { const x = k * dt; return Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); }, g = w.g * Math.min(1.25, w.H / 2.8);
  for (let i = n(95 * g); i > 0; i--) { const d = rnd(-1.5, w.T + 1), s = Onda.shape(d, w), x = w.xc + w.dir * d, l = Math.max(-s.R * 1.05, Onda.cv(s.pm)[1] * s.R) / .8, big = Math.random() < .3; spray.add(x, .15, w.zw + l * .8 + rnd(-.5, .4), w.dir * 1.5, rnd(1, 4.2) * g, -w.c - rnd(0, 2), 1.4, .9, big ? rnd(.5, .95) : rnd(.04, .12), big ? .10 : .6, big ? 0 : 1); }
  for (let i = n(80 * g); i > 0; i--) { const d = -Math.pow(Math.random(), 1.6) * 24 - .5, x = w.xc + w.dir * d, h = w.H * .8 * Math.exp(d * .012), big = Math.random() < .5; spray.add(x, h * rnd(.4, 1), w.zw + rnd(-1, 2), w.dir * 1, rnd(.8, 3.4) * g, -w.c, 1.6, .9, big ? rnd(.6, 1.2) : rnd(.06, .17), big ? .11 : .42, big ? 0 : 1); }
  for (let i = n(75 * g); i > 0; i--) { const d = rnd(-1, w.T + 13), s = Onda.shape(d, w); if (s.b < .6) continue; const p = Math.min(s.pm, 1.9), x = w.xc + w.dir * d; spray.add(x, s.R * (1 - Math.cos(p)) + .05, w.zw + s.R * Math.sin(p), -w.dir * .5, rnd(.8, 2.4), rnd(.5, 3.5) - w.c * .5, .7, .9, rnd(.05, .17), .30, Math.random() < .6 ? 1 : 0); }
}
function criaRastro() {
  const N = 70, p = new Float32Array(N * 6), a = new Float32Array(N * 2), ix = [], u2 = new Float32Array(N * 4), g = new THREE.BufferGeometry(); for (let i = 0; i < N - 1; i++) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 1)); g.setAttribute('m', new THREE.BufferAttribute(u2, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'precision highp float;precision highp int;in vec3 position;in float a;in vec2 m;uniform mat4 projectionMatrix,viewMatrix;out float A,e;out vec2 q;out vec3 vP;void main(){A=a;e=float(gl_VertexID%2)*2.-1.;q=m;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;precision highp int;' + LUZ + Onda.GLSL + 'in float A,e;in vec2 q;in vec3 vP;uniform sampler2D tFoam;uniform vec3 cameraPosition;out vec4 o;void main(){vec3 f=texture(tFoam,q*.45).rgb,f2=texture(tFoam,q*1.1+.3).rgb;float c=A*smoothstep(1.,.35,abs(e));float d=smoothstep(1.-c,1.35-c*.7,f.g*.6+f2.r*.5+c*.35)*.85;vec3 k=vec3(.86,.89,.90)/PI*(ESUN*sunVis(vP)*.42+amb(vec3(0.,1.,0.))*2.6);k=haze(k,vP,cameraPosition,1.);o=vec4(k*d,d);}' })); m.frustumCulled = false; m.renderOrder = 5; let L = [];
  const A = new V3(), B = new V3(), C = new V3(); return { m, zera() { L = []; }, poe(x, my, wd, al) { const l = L[L.length - 1]; if (!l || Math.hypot(l.x - x, l.y - my) > .30) { L.push({ x, y: my, wd, al, t: 0 }); if (L.length > N) L.shift(); } },
    tick(dt) { let k = 0; for (const l of L) { l.t += dt; l.wd += dt * .16; } for (let i = 0; i < N; i++) { const l = L[Math.min(i, L.length - 1)]; if (!l || i >= L.length || !w) { a[i * 2] = a[i * 2 + 1] = 0; if (l && w) { for (let j = 0; j < 6; j++) p[i * 6 + j] = i ? p[i * 6 - 6 + j] : 0; } continue; } const o = L[Math.min(i + 1, L.length - 1)], o2 = L[Math.max(0, i - 1)], dx = o.x - o2.x, dy = o.y - o2.y, q = Math.hypot(dx, dy) || 1, s = Onda.shape(D(l.x), w), ar = l.y - w.zw, vis = ar < crista(s) * 1.02 ? 1 : 0, arc = Math.min(ar, crista(s)); naParede(l.x - dy / q * l.wd, Math.min(arc + dx / q * l.wd, crista(s)), A); naParede(l.x + dy / q * l.wd, Math.min(arc - dx / q * l.wd, crista(s)), B); A.y += .035; B.y += .035; A.z -= .03; B.z -= .03; p.set([A.x, A.y, A.z, B.x, B.y, B.z], i * 6); u2.set([l.x - dy / q * l.wd, l.y + dx / q * l.wd, l.x + dy / q * l.wd, l.y - dx / q * l.wd], i * 4); const al = l.al * vis * Math.max(0, 1 - l.t / 4.5) * Math.min(1, i / 3); a[i * 2] = a[i * 2 + 1] = Math.min(1, al); } for (const n of ['position', 'a', 'm']) g.attributes[n].needsUpdate = true; } };
}

// ---------------------------------------------------------------- camera
const cT = new V3(), cL = new V3();
function camera(dt) {
  const P = r.P, dir = w ? w.dir : 1, as = innerWidth / innerHeight; let fov = as < 1 ? 74 : 56, k = 7;
  if (J.fase === 'menu') { const t = J.t * .10; cT.set(P.x - 3.3 + Math.sin(t) * .25, P.y + .95 + Math.sin(t * 1.7) * .06, P.z - .35); cL.set(P.x + 3, P.y + .86, P.z - 1.45); if (as >= 1) { cL.y -= innerWidth <= 860 && innerHeight > 480 ? 1.62 : .72; cL.z -= .1; cT.y += .12; } if (as < 1) { cL.y -= 1.75; cL.z += 1.15; } fov = as < 1 ? 62 : 42; if (PICO.vista) for (const q of [cT, cL]) q.sub(P).applyAxisAngle(CIMA, PICO.vista).add(P); }
  else if (J.fase === 'remada' || J.fase === 'fim') { const q = ss(30, 4, w.zw - ZS), D1 = mix(as < 1 ? 13 : 9.5, (as < 1 ? 11 : 7.4) + (w.H0 - 2.4) * 1.3, q); cT.set(P.x + dir * 1.1, 1.75, P.z - D1); cL.set(P.x + dir * .9, 1.35, P.z); fov = as < 1 ? 52 : 40; }
  else { // de frente para a onda, como no original; dentro do tubo, entra atras do surfista
    const tb = r.tubo > .25 ? 1 : 0; r.tbk = mix(r.tbk || 0, tb, Math.min(1, dt * 2.6)); const q = r.tbk, ret = as < 1, D0 = (ret ? 9 : 6.1) + Math.max(0, w.H0 - 2.4) * .9, Rt = Onda.shape(D(cam.position.x), w).R, gr = Math.max(0, (w ? w.H0 : 2.4) - 2.4), base = Math.max(0, P.y - 1.2);
    cT.set(P.x + dir * mix(ret ? -.5 : -1.5, -2.9, q), mix(1.35 + gr * .25 + base * .5, Math.max(P.y + .5, Rt * .72), q), mix(P.z - D0, w.zw - Rt * .22, q)); cL.set(P.x + dir * mix(ret ? .1 : .7, ret ? .9 : 3.6, q), mix(1.25 + gr * .30 + base * .72, P.y + .72, q), P.z + mix(0, -.25, q)); fov = mix(ret ? 52 : 40, 66, q); if (J.fase === 'vaca') k = 3; }
  if (!J.cam) { J.cam = { o: cT.clone().sub(P), l: cL.clone().sub(P), f: fov, py: P.y }; } const c = J.cam, a = 1 - Math.exp(-dt * (J.fase === 'onda' ? 5 : k * .6)); c.py = mix(c.py, P.y, 1 - Math.exp(-dt * 9)); c.o.lerp(cT.sub(P), a); c.l.lerp(cL.sub(P), a); c.f = mix(c.f, fov, a); cam.position.set(P.x + c.o.x, c.py + c.o.y, P.z + c.o.z); cL.set(P.x + c.l.x, c.py + c.l.y, P.z + c.l.z);
  if (w) { const n = nivel(cam.position.x, cam.position.z), min = n.y + (J.fase === 'vaca' && J.tf > .9 ? -.6 : .42); if (cam.position.y < min && !(r.tbk > .5)) cam.position.y = min; }
  if (!calmo && J.fase === 'onda') { const q = (r.v * .0012 + (r.sp || 0) * .0006 + (1 - r.est) * .02); cam.position.x += Math.sin(J.t * 31) * q; cam.position.y += Math.sin(J.t * 37 + 1) * q; }
  cam.fov = c.f; cam.aspect = as; cam.lookAt(cL); if (!calmo) cam.rotateZ(cl((r.roll || 0) * -.10, -.12, .12)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// ---------------------------------------------------------------- telas
const toque = matchMedia('(pointer:coarse)').matches; let dT = 0; function dica(l) { const e = $('#dica'); if (!l) { e.classList.remove('on'); e.textContent = ''; return; } e.innerHTML = l.map(([k, t]) => `<span><kbd>${toque ? k.replace('X', 'A').replace('Z', 'B') : k}</kbd>${t}</span>`).join(''); e.classList.add('on'); dT = 6.5; }
const poe = (() => { const m = {}; return q => m[q] || (m[q] = (e => ({ set t(v) { v = String(v); if (v !== e.v) e.el.textContent = e.v = v; }, set x(v) { v = (+v || 0).toFixed(2); if (v !== e.v) { e.v = v; e.el.style.transform = `scaleX(${v})`; } } }))({ el: $(q) })); })(); // so mexe na pagina quando o valor muda
function hud() {
  if (!r) return; const o = J.fase === 'onda' || J.fase === 'vaca' || J.fase === 'saida'; poe('#vel b').t = Math.round((o ? r.v : r.rem * 1.6) * 3.6); poe('#nota b').t = fmt2(o ? r.nota : J.modo === 'bateria' ? soma(J.notas) : J.ult || 0); poe('#nota i').t = o ? 'nota da onda' : J.modo === 'bateria' ? 'soma das 2 melhores' : 'última onda';
  poe('#bP').x = J.dano; poe('#bF').x = J.folego; $('#bP').parentNode.classList.toggle('mal', J.dano > .65); poe('#res').t = J.modo === 'livre' ? '' : '× ' + J.pranchas; $('#bP').closest('.b').hidden = J.dano < .02;
  if (J.modo === 'bateria' && J.rival) placar();
  const p = $('#pico'); if (J.fase === 'remada' && w) { const d = D(r.X), z = w.zw - r.z; let t = ''; if (w.esp) t = z > 45 || z < 0 ? '' : z > 8 ? 'Espumeiro vindo' : (toque ? 'B' : 'Z') + ' agora: joelhinho'; else if (r.pode) t = r.q < .32 ? 'Espere…' : 'Drope agora · ' + (toque ? 'A' : 'X'); else if (z < 45 && z > -4) { const lado = w.dir > 0 ? 'Direita' : 'Esquerda'; t = d < 2.5 ? `${lado} · saia do pico ${w.dir > 0 ? '←' : '→'}` : d > 17 ? `${lado} · chegue no pico ${w.dir > 0 ? '→' : '←'}` : z < 24 ? `${lado} · reme!` : `${lado} vindo`; } else if (z >= 45) t = 'Série no fundo'; poe('#pico').t = t; p.classList.toggle('ja', !!r.pode && r.q >= .32 || w.esp && z < 8 && z > 0); p.hidden = !t; $('#rem').hidden = false; poe('#rem u').x = r.rem; } else { p.hidden = true; $('#rem').hidden = true; }
}
// quadro da bateria: so escreve o que mudou
const relogio = t => { const s = Math.max(0, Math.ceil(t * Camp.VEZES)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }; // tempo de bateria, que corre mais que o real
function placar() {
  const q = J.rival, s = relogio(J.rel), n = Camp.curto(Camp.POR[q.id].nome), si = situacao(J.notas, q.notas); poe('#rel').t = s; J.comb = si[0] === 'C';
  [J.notas, q.notas].forEach((a, i) => { const m = melhores(a); poe('#pt' + i).t = fmt2(soma(a)); poe('#pa' + i).t = a.length ? fmt2(m[0]) : '–'; poe('#pb' + i).t = a.length > 1 ? fmt2(m[1]) : '–'; });
  poe('#sit').t = J.notas.length || q.notas.length ? si : 'Somam as 2 melhores ondas'; poe('#pq0').t = J.prio > 0 ? 'P' : ''; poe('#pq1').t = J.prio < 0 ? 'P' : '';
  poe('#est').t = q.est === 'surfando' ? n + ' surfando' : q.est === 'nota' ? n + ' esperando nota' : q.t - q.tu < 4 ? n + ' tirou ' + fmt2(q.ult) : '';
}
const corLycra = s => 'rgb(' + s.ly.map(x => Math.round(255 * Math.pow(x, 1 / 2.2))).join() + ')';
function placarNomes() { const g = J.jogo; $('#pn0').textContent = Camp.curto(J.surf.nome); $('#pn1').textContent = Camp.curto(Camp.POR[J.rival.id].nome); $('#pq0').style.background = corLycra(J.surf); $('#pq0').style.color = J.surf.ly[0] > .3 ? '#0b1a26' : '#fff'; $('#fz').innerHTML = `<i>${g ? Camp.FASES[g.fase].c : 'Bateria'}</i><i>${PICO.curto}</i>`; }

// ---------------------------------------------------------------- telas do campeonato
const pts = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), LUGAR = ['9º lugar', '5º lugar', 'Semifinalista', 'Vice-campeão', 'Campeão'], POSTO = ['9º', '5º', '3º', '2º', '1º'];
const noPico = p => (p.id === 'barra' ? 'na ' : 'em ') + (p.id === 'saladita' ? p.nome : p.curto), nomeDe = id => Camp.POR[id].nome, mostra = t => { tTela = performance.now(); document.body.dataset.tela = t; };
// toque duplo: o segundo toque, no mesmo lugar, nao vale na tela que acabou de abrir
let tTela = 0, toqueA = [0, 0, -1e9];
function repetido(e) { const t = performance.now(), [x, y, a] = toqueA; toqueA = [e.clientX, e.clientY, t]; return e.isTrusted && t - a < 450 && tTela >= a && Math.hypot(e.clientX - x, e.clientY - y) < 30; }
const min = s => s[0].toLowerCase() + s.slice(1);
// fim de bateria: as duas linhas com todas as notas; as que somam ficam em destaque
function fimTela(v, txt) {
  const g = J.jogo, q = J.rival, l = [{ n: J.surf.nome, a: J.notas, eu: 1 }, { n: nomeDe(q.id), a: q.notas }]; if (!v) l.reverse(); const m = g && Camp.minha(J.camp), cai = g && !m && Camp.quedas(Camp.atual(J.camp))[J.camp.eu], igual = soma(l[0].a) === soma(l[1].a), fin = g && g.fase === 3;
  $('#fimT').textContent = fin ? (v ? 'Campeão ' : 'Vice-campeão ') + noPico(PICO) : g ? (v ? 'Classificado' : 'Eliminado') : v ? 'Você venceu' : Camp.compara(q.notas, J.notas) ? 'Você perdeu' : 'Empate';
  $('#fimS').textContent = [g ? Camp.FASES[g.fase].n + ', ' + PICO.nome : Camp.AVULSA.n + ', ' + PICO.nome, txt, igual && l[0].a.length ? melhores(l[0].a)[0] !== melhores(l[1].a)[0] ? 'Empate decidido pela maior onda' : Camp.compara(J.notas, q.notas) ? 'Empate decidido pela terceira onda' : g ? 'Empate decidido pela cabeça de chave' : '' : '', g && !J.gravou ? 'Este navegador não guardou o campeonato: não feche a página' : ''].filter(Boolean).join('. ') + (m ? `\nAgora, ${min(Camp.FASES[m.fase].n)} contra ${nomeDe(m.rival)}` : g ? `\nVocê ${cai > 2 ? '' : `ficou em ${POSTO[cai]} lugar e `}somou ${pts(Camp.PONTOS[cai])} pontos` : '');
  $('#fimL').innerHTML = l.map((x, i) => { const o = x.a.map((n, k) => [n, k]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(y => y[1]); return `<li class="${x.eu ? 'eu' : ''}"><span>${i + 1}</span><b>${x.n}</b><em>${fmt2(soma(x.a))}</em><i>${x.a.map((n, k) => o.includes(k) ? `<u>${fmt2(n)}</u>` : fmt2(n)).join(' ') || 'nenhuma onda'}</i></li>`; }).join('');
  $('#fimB').textContent = g ? 'Continuar' : 'Outra bateria'; $('#fimM').textContent = g ? 'Voltar ao início' : 'Trocar surfista ou prancha'; mostra('fim');
}
// menu do campeonato: o mesmo de escolher surfista e prancha, com o que estiver guardado
function querCamp(v) { document.body.dataset.quer = v ? 'camp' : ''; $('#menu .per').textContent = v ? 'Com quem você vai disputar?' : 'Com quem você quer surfar?'; if (v) guardado(true); mostra('menu'); }
function guardado(traz) {
  if (document.body.dataset.quer !== 'camp') return; const c = J.camp = Camp.le(J.prancha), fim = c && Camp.acabou(c), b = $('#cNovo'); $('#cSegue').hidden = !c; $('#cSegue').textContent = fim ? 'Ver resultado' : 'Continuar'; b.textContent = c ? 'Começar outro' : 'Começar'; b.classList.toggle('p', !c); delete b.dataset.certo;
  const e = c && c.e.length - 1, m = c && Camp.minha(c); $('#campS').textContent = !c ? 'Quatro etapas de ' + PRANCHAS[J.prancha].nome.toLowerCase() + ': Barra, Saladita, Pipeline e Teahupo\'o' : (fim ? 'Terminado' : `Em andamento: etapa ${e + 1} de 4, ${PICOS[Camp.ETAPAS[e]].curto}${m ? ', ' + Camp.FASES[m.fase].n.toLowerCase() : ''}`) + ', com ' + nomeDe(c.eu);
  if (c && traz) trocaSurf(c.eu);
}
function trocaSurf(id) { J.surf = SURFISTAS.find(s => s.id === id); menuTela(); visual(); S.goofy = J.surf.goofy; }
function novoCamp() { const b = $('#cNovo'); if (J.camp && !Camp.acabou(J.camp) && !b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Apagar o atual?'; tTela = performance.now(); return; } J.camp = Camp.novo(J.prancha, J.surf.id); Camp.salva(J.camp); telaCamp('chave'); }
function segueCamp() { const c = J.camp; if (!c) return; trocaSurf(c.eu); J.prancha = S.prancha = c.pr; telaCamp(Camp.acabou(c) ? 'final' : Camp.fechada(Camp.atual(c)) ? 'etapa' : 'chave'); }
// leva ao pico da etapa antes de mostrar a chave; sem rede, da para tentar de novo ou sair
async function vaiEtapa() {
  const id = Camp.ETAPAS[J.camp.e.length - 1], n = PICOS[id].nome; 
  document.body.classList.add('indo'); cena2('Etapa ' + J.camp.e.length + ' de 4', n, '<p class="vg">Indo para ' + n + '…</p>', null, ['Voltar ao início', 'inicio']); let ok = false, meu = pedido + 1;
  try { ok = await poePico(id); } catch (e) { if (pedido !== meu) return false; pedido++; document.body.classList.remove('indo'); cena2('Etapa ' + J.camp.e.length + ' de 4', n, '<p class="vg">Não consegui baixar esse pico. Confira a internet e tente de novo.</p>', ['Tentar de novo', 'chave'], ['Voltar ao início', 'inicio']); return false; }
  if (ok) document.body.classList.remove('indo'); return ok;
}
function cena2(t, sub, html, a, b, cl = '') { $('#camp').className = 't ' + cl; $('#cT').textContent = t; $('#cS').textContent = sub; $('#cC').innerHTML = html; for (const [e, q] of [['#cB', a], ['#cB2', b]]) { $(e).hidden = !q; if (q) { $(e).textContent = q[0]; $(e).dataset.camp = q[1]; } } $('#camp').scrollTop = 0; mostra('camp'); }
const linhaJ = (id, n, g, c, sem) => `<p class="${id === c.eu ? 'eu' : ''}${g && g !== id ? ' fora' : ''}"><i>${id ? sem.indexOf(id) + 1 : ''}</i><b>${id ? Camp.curto(nomeDe(id)) : '&nbsp;'}</b><em>${n ? fmt2(Camp.total(n)) : ''}</em></p>`;
// o que falta para o titulo, em uma frase
function resta(c) { const x = Camp.corrida(c, c.eu), n = nomeDe(x.lider); if (!x.falta) return ''; if (x.decidido) return x.pos === 1 ? 'O título já é seu' : n + ' já garantiu o título'; return x.pos === 1 ? x.frente ? `Você lidera por ${pts(x.frente)} pontos` : 'Você lidera no desempate' : x.atras ? `Você está a ${pts(x.atras)} pontos do líder, ${n}` : `Mesmos pontos do líder, ${n}`; }
async function telaCamp(v, f) {
  const c = J.camp; if (!c) return menu('inicio'); if (J.fase !== 'menu') menu('camp');
  if (v === 'chave' && !Camp.fechada(Camp.atual(c)) && PICO.id !== Camp.ETAPAS[c.e.length - 1]) { if (!await vaiEtapa()) return; menu('camp'); }
  const k = c.e.length, e = Camp.atual(c), P = PICOS[Camp.ETAPAS[k - 1]], m = Camp.minha(c), pr = PRANCHAS[c.pr].nome;
  if (v === 'chave') {
    const j = Camp.jogos(e), on = f !== undefined ? f : Math.min(e.f.length, 3); cena2(P.nome, `Etapa ${k} de 4, ${pr.toLowerCase()}.${m ? ` ${Camp.FASES[m.fase].n} contra ${nomeDe(m.rival)}` : ''}`.replace(/\.$/, ''), `<div class="ab">${Camp.FASES.map((x, i) => `<button data-aba="${i}" aria-pressed="${i === on}">${x.c}</button>`).join('')}</div><div class="ch">${j.map((l, i) => `<div class="co${i === on ? ' on' : ''}"><h3>${Camp.FASES[i].n}</h3>${l.map(x => `<div class="jg${m && i === m.fase && (x.a === c.eu || x.b === c.eu) ? ' vez' : ''}">${linhaJ(x.a, x.n && x.n[0], x.g, c, e.sem)}${linhaJ(x.b, x.n && x.n[1], x.g, c, e.sem)}</div>`).join('')}</div>`).join('')}</div>`, m ? ['Ir para a bateria', 'cartao'] : ['Ver o resultado', 'etapa'], m ? ['Voltar ao início', 'inicio'] : null);
  } else if (v === 'cartao') {
    if (!m) return telaCamp('etapa'); const r = Camp.ranking(c), l = [c.eu, m.rival].map((id, i) => { const s = Camp.POR[id], x = r.find(y => y.id === id), u = m.fase && Camp.jogos(e)[m.fase - 1].find(j => j.g === id); return `<div class="${i ? '' : 'eu'}"><b>${s.nome}</b><span>${Camp.PAISES[s.pais]}, ${min(s.base)}</span><span>Cabeça de chave ${e.sem.indexOf(id) + 1}</span><span>${k > 1 ? pts(x.tot) + ' pontos no ranking' : 'Melhor pico: ' + PICOS[s.forte].curto}</span>${u ? `<span>Última bateria: ${fmt2(Camp.total(u.n[u.a === id ? 0 : 1]))}</span>` : ''}</div>`; });
    cena2(Camp.FASES[m.fase].n, `${P.nome}, etapa ${k} de 4`, `<div class="ct">${l.join('<i>contra</i>')}</div><p class="rg">${Camp.TEMPO * Camp.VEZES / 60} minutos. Somam as 2 melhores ondas.</p>`, ['Entrar na água', 'agua'], ['Ver a chave', 'chave']);
  } else if (v === 'etapa') {
    const q = Camp.quedas(e), eu = q[c.eu], por = n => Object.keys(q).filter(id => q[id] === n), li = n => por(n).map(id => `<li class="${id === c.eu ? 'eu' : ''}"><span>${POSTO[n]}</span><b>${nomeDe(id)}</b><em>${pts(Camp.PONTOS[n])}</em></li>`).join('');
    cena2(LUGAR[eu] + ' ' + noPico(P), `Etapa ${k} de 4: você somou ${pts(Camp.PONTOS[eu])} pontos`, `<ol class="po">${li(4) + li(3) + li(2) + (eu < 2 ? li(eu).match(/<li class="eu">.*?<\/li>/)[0] : '')}</ol>`, ['Ver o ranking', 'ranking'], ['Ver a chave', 'chave'], eu > 3 ? 'ouro' : '');
  } else if (v === 'ranking') {
    const r = Camp.ranking(c), fim = Camp.acabou(c), h = Camp.ETAPAS.map(id => `<i><u>${PICOS[id].curto}</u><s>${id.slice(0, 3)}</s></i>`).join('');
    cena2('Ranking', `${pr}, ${r[0].pts.length} de 4 etapas. ${fim ? '' : resta(c)}`.replace(/\. $/, ''), `<ol class="rk"><li class="cb"><span></span><b>Surfista</b><small></small>${h}<em>Total</em></li>${r.map((x, i) => `<li class="${x.id === c.eu ? 'eu' : ''}"><span>${i + 1}</span><b><u>${nomeDe(x.id)}</u><s>${Camp.curto(nomeDe(x.id))}</s></b><small>${Camp.POR[x.id].pais}</small>${[0, 1, 2, 3].map(n => `<i>${x.pts[n] ? pts(x.pts[n]) : ''}</i>`).join('')}<em>${pts(x.tot)}</em></li>`).join('')}</ol>`, fim ? ['Ver o campeão', 'final'] : ['Ir para ' + (k > 1 ? '' : 'La ') + PICOS[Camp.ETAPAS[k]].curto, 'avanca'], fim ? null : ['Voltar ao início', 'inicio']);
  } else if (v === 'final') {
    const r = Camp.ranking(c), i = r.findIndex(x => x.id === c.eu), x = r[i], y = r[0]; const g = x.pts.filter(n => n === Camp.PONTOS[4]).length; cena2(i ? `${i + 1}º do mundo` : 'Campeão Mundial', `Campeonato Mundial SURFIO, ${pr.toLowerCase()}`, `<div class="fm"><b>${nomeDe(c.eu)}</b><p>${pts(x.tot)} pontos${g > 3 ? ', o máximo possível: venceu as quatro etapas' : g ? `, ${['', 'uma etapa vencida', 'duas etapas vencidas', 'três etapas vencidas'][g]}` : ''}</p><ol class="po">${x.pts.map((n, k) => `<li><b>${PICOS[Camp.ETAPAS[k]].nome}</b><span>${POSTO[Camp.PONTOS.indexOf(n)]}</span><em>${pts(n)}</em></li>`).join('')}</ol>${i ? `<p>O campeão mundial é ${nomeDe(y.id)}, com ${pts(y.tot)} pontos.</p>` : ''}</div>`, ['Voltar ao início', 'inicio'], ['Ver o ranking', 'ranking'], i ? '' : 'ouro tit');
  }
}
function acaoCamp(q) {
  const c = J.camp; if (q === 'inicio') { pedido++; document.body.classList.remove('indo'); $('#indo').textContent = ''; document.body.dataset.quer = ''; J.camp = null; return menu('inicio'); }
  if (q === 'avanca') { Camp.avanca(c); Camp.salva(c); return telaCamp('chave'); }
  if (q === 'agua') { const m = Camp.minha(c); if (m) comeca('bateria', m); return; } telaCamp(q);
}
function menuTela() {
  $('#surfs').innerHTML = SURFISTAS.map((s, i) => `<button data-s="${i}" aria-pressed="${s === J.surf}"><b>${s.nome}</b><span>${s.base}</span><small>${s.txt}</small></button>`).join(''); $('#attr').innerHTML = ATR.map(([k, n]) => `<li><span>${n}</span><i><u style="transform:scaleX(${J.surf.at[k] / 10})"></u></i></li>`).join(''); $('#prs').innerHTML = Object.entries(PRANCHAS).map(([k, b]) => `<button data-p="${k}" aria-pressed="${k === J.prancha}"><b>${b.nome}</b><span>${b.med}</span><small>${k === 'longboard' ? 'Entra fácil, anda no bico' : 'Solta, para batida e aéreo'}</small></button>`).join(''); let rec = 0; try { rec = +localStorage.getItem(recId()) || 0; } catch (e) { } $('#rec').textContent = rec ? 'Sua melhor onda: ' + fmt2(rec) : '';
}
function visual() { const s = J.surf, u = S.uni; u.uSkin.value.set(...s.skin); u.uHair.value.set(...s.hair); u.uLy.value.set(...s.ly); u.uSh.value.set(...s.sh); const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'), claro = s.ly[0] > .3; g.textAlign = 'center'; g.fillStyle = s.cor; g.beginPath(); g.arc(128, 128, 62, Math.PI, 0); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) g.fillRect(60, 84 + i * 12, 136, 2 + i * 1.4); g.globalCompositeOperation = 'source-over'; g.fillStyle = claro ? '#16323b' : '#f3e7cf'; g.beginPath(); g.moveTo(58, 146); g.bezierCurveTo(96, 146, 106, 92, 146, 100); g.bezierCurveTo(120, 112, 134, 146, 200, 146); g.closePath(); g.fill(); g.font = '800 60px "Archivo", "Helvetica Neue", Arial, sans-serif'; g.fillText('SURFIO', 128, 202, 210); g.font = '600 21px "Archivo", "Helvetica Neue", Arial, sans-serif'; g.fillText('BARRA DA TIJUCA', 128, 230, 200); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (u.tEst.value) u.tEst.value.dispose(); u.tEst.value = t; }
function menu(tela = 'menu') { J.fase = 'menu'; tTela = performance.now(); picosTela(); J.modo = 'livre'; J.sub = 0; J.wet = 0; document.body.dataset.tela = tela; menuTela(); w = Object.assign(novaOnda(), { dir: 1, H0: 1.9, H: .9, zw: ZM + 46, xc: -30, g: 0 }); r = { X: 0, z: ZM, h: 0, v: 0, est: 1, roll: 0, P: new V3(0, 0, ZM), rem: 0, nota: 0 }; S.goofy = J.surf.goofy; S.prancha = J.prancha; S.snap('senta'); J.cam = null; pos.reset(); spray.clear(); rastro.zera(); visual(); J.fade = 1; }
function passoMenu(dt) { const y = swell(0, ZM); r.P.set(0, y - .02, ZM); eF.set(.97, .03 + Math.sin(J.t * .8) * .03, -.22).applyAxisAngle(CIMA, PICO.vista).normalize(); eD.crossVectors(eF, CIMA).normalize(); eN.crossVectors(eD, eF); S.update(dt, 'senta', 6, r.P, eF, eN, CIMA, J.t, {}); }
function comeca(modo, jogo) { Som.start(); J.modo = modo; J.dano = 0; J.folego = 1; J.pranchas = 3; J.notas = []; J.ult = 0; J.wet = 0; J.comb = J.fim = false; J.jogo = jogo || null; document.body.dataset.tela = 'jogo'; document.body.dataset.modo = modo; J.fade = 1; if (modo === 'bateria') bateria(); else { lineup(true); aviso(PICO.nome, 'free surf', 2.4); } }
function pausa(v) { if (!['remada', 'onda', 'vaca', 'saida'].includes(J.fase)) return; J.pausa = v; document.body.classList.toggle('pausa', v); $('#sair').textContent = J.jogo ? 'Sair da bateria' : 'Trocar surfista ou prancha'; if (v) $('#qps').textContent = (J.jogo ? 'Se sair, a bateria recomeça do zero. ' : '') + (Q.fps ? `${Q.fps} quadros por segundo, imagem ${rn.domElement.width} × ${rn.domElement.height}` : ''); Som.pausa(v); }

// ---------------------------------------------------------------- laco
function passo(dt) {
  J.t += dt; J.tf += dt; J.wet = Math.max(0, J.wet - dt * .28); if (!['vaca', 'saida'].includes(J.fase)) J.fade = Math.max(0, J.fade - dt * 2.6);
  if (J.modo === 'bateria' && !['menu', 'fim'].includes(J.fase)) passoBateria(dt);
  if (J.fase !== 'menu') ondaTick(dt); const f = { remada: passoRemada, onda: passoOnda, vaca: passoVaca, saida: passoSaida, menu: passoMenu }[J.fase]; if (f) f(dt); ambienteOnda(dt); spray.tick(dt); rastro.tick(dt); K.aP = K.bP = K.aS = 0; if (avT > 0 && (avT -= dt) <= 0) $('#av').classList.remove('on'); if (mT > 0 && (mT -= dt) <= 0) $('#man').classList.remove('on'); if (dT > 0 && (dT -= dt) <= 0) $('#dica').classList.remove('on');
  const o = J.fase === 'onda'; Som.set({ esp: w ? w.g * Math.exp(-Math.abs(D(r.X)) / 14) * .8 : 0, vel: o ? r.v : 0, bor: o && !r.ar ? cl((r.sp || 0) / 28, .06, 1) : 0, sub: J.sub > .3, tubo: r.tubo > .2 });
}
function desenha(dt) {
  camera(dt); U.uTime.value = J.t; if (w) { U.uDir.value = w.dir; U.uCurl.value = w.xc; U.uZw.value = w.zw; U.uH.value = w.H; U.uT.value = w.T; U.uG.value = w.g; } U.uX.value = cam.position.x; U.uCut.value = r.tubo > .05 && (r.tbk || 0) < .96 ? (cam.position.distanceTo(r.P) - .5) * (1 - ss(.84, .96, r.tbk || 0)) : 0; mar.corte(cam.position, J.fase === 'menu' ? null : w, U.uCut.value > 0); S.shadow(rn, P1.copy(r.P).setY(r.P.y + .8)); const f = pos.mF.uniforms; f.tm.value = J.t; f.wet.value = J.wet; f.fade.value = J.fade; f.sub.value = J.sub; f.exp0.value = PICO.expo * (J.fase === 'menu' ? .62 : .71) * (r.tubo > 0 ? 1.05 : 1); f.sun.value = desenha.sol || 0; const k = pos.render(cena, cam, dt, calmo ? .08 : .22); let sol = 0; if (k.on > 0) { sol = k.on * .10; if (w && J.fase !== 'menu') { const n = Onda.shape(D(cam.position.x + 4 * w.dir), w); if (cam.position.y < n.H * .8 && w.dir > 0 && w.zw - cam.position.z < 6 && w.zw - cam.position.z > -4) sol *= .15; } } desenha.sol = mix(desenha.sol || 0, sol, .15);
}
// Resolucao: desce so quando os quadros atrasam de verdade e volta a subir entre uma onda e outra.
const NIV = LEVE ? [.55, .65, .75, .85, 1, 1.15] : [.42, .5, .6, .72, .85, 1]; let res = LEVE ? .85 : 1;
const Q = { n: NIV.indexOf(res), alvo: 16.7, v: [], pula: 40, ruim: 0, bom: 0, ini: null, teto: 9, livre: 0, subiu: -1e9,
  vai(n) { Q.n = n; res = NIV[n]; Q.v.length = 0; Q.pula = 12; Q.ruim = Q.bom = 0; tamanho(); },
  mede(ms, t) { if (ms > 200) { Q.pula = 12; return; } if (Q.pula > 0) { Q.pula--; return; } Q.v.push(ms); if (Q.v.length < 45) return; const o = Q.v.sort((a, b) => a - b), med = o[22]; Q.fps = Math.round(1000 / (o.reduce((a, b) => a + b) / 45)); const len = o.filter(x => x > Q.alvo * 1.45).length / 45; Q.v = [];
    if (Q.alvo > 17 && med < Q.alvo * .75) { Q.alvo = 16.7; return; } // o limite de 30 quadros acabou
    if (med > Q.alvo * 1.25 || len > .25) { Q.bom = 0; if (t - Q.subiu < 12000) { Q.teto = Q.n; Q.livre = t + 90000; Q.subiu = -1e9; } if (++Q.ruim < 2 && !Q.ini) return; if (!Q.ini) Q.ini = { n: Q.n, med };
      if (Q.n > 0) return Q.vai(Q.n - 1); if (Math.abs(med - 33.3) < 3 && med > Q.ini.med * .88) { Q.alvo = Math.max(16.7, med); const n = Q.ini.n; Q.ini = null; if (n > 0) Q.vai(n); } else Q.ini = null; } // baixar nao adiantou: o aparelho limita os quadros (pouca energia), entao fica com a imagem boa
    else { Q.ini = null; Q.ruim = 0; Q.bom = len < .07 ? Q.bom + 1 : 0; } },
  sobe() { const t = performance.now(); if (Q.bom >= 4 && Q.n < NIV.length - 1 && (Q.n + 1 < Q.teto || t > Q.livre)) { if (t > Q.livre) Q.teto = 9; Q.subiu = t; Q.vai(Q.n + 1); } } };
let telaW = 0, telaH = 0; function tamanho() { telaW = innerWidth; telaH = innerHeight; const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(innerWidth * dpr * res), H = Math.round(innerHeight * dpr * res); rn.setPixelRatio(1); rn.setSize(W, H, false); pos.size(W, H); pos.reset(); }
let ult = 0; function laco(t) { requestAnimationFrame(laco); let ms = t - ult; ult = t; if (innerWidth !== telaW || innerHeight !== telaH) tamanho(); /* o iPhone as vezes avisa o giro antes de trocar as medidas */ if (J.pausa || document.hidden || ms <= 0) { Q.pula = 12; return; } Q.mede(ms, t); const k = Math.round(ms / 16.667); if (k > 0 && Math.abs(ms - k * 16.667) < 2.5) ms = k * 16.667; /* tira o tremor do relogio */ const dt = Math.min(.05, ms / 1000), n = Math.max(1, Math.ceil(dt / .0201)); for (let i = 0; i < n; i++) passo(dt / n); hud(); desenha(dt); }

// ---------------------------------------------------------------- picos: baixa e troca o cenario
const pegaTex = (n, o = {}, av = () => { }) => new Promise((ok, no) => new THREE.TextureLoader().load('assets/' + n, t => { t.wrapS = THREE.RepeatWrapping; t.wrapT = o.cy ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = o.an || (LEVE ? 3 : 8); t.minFilter = THREE.LinearMipmapLinearFilter; av(); ok(t); }, undefined, () => no(Error(n))));
const pegaBin = (n, av = () => { }) => fetch('assets/' + n).then(q => { if (!q.ok) throw Error(n); return q.text(); }).then(t => { const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); av(); return a.buffer; });
let costaG = null, pedido = 0;
function luzDoPico(p) { const g = Math.PI / 180, [e, a] = p.sol, c = Math.cos(e * g); SUN[0] = c * Math.cos(a * g); SUN[1] = Math.sin(e * g); SUN[2] = c * Math.sin(a * g); const v = (k, x) => U[k].value.set(...x); v('uSun', SUN); v('uES', p.es); p.amb.forEach((x, i) => v('uA' + i, x)); v('uBr', p.br); v('uCor', p.cor); v('uAb', p.abs); const h = Math.abs(Math.sin(a * g)); U.uSo.value.set(Math.tan(e * g) / h, Math.cos(a * g) / h); U.uRo.value.set((13 - a) / 360, 0); U.uLb.value = p.labio; U.uFz.value = p.fundo; U.uRas.value = p.raso; U.uPr.value = p.faixa; U.uRoc.value = p.rocha; }
async function poePico(id, av) {
  const p = PICOS[id], n = ++pedido, x = await Promise.all([pegaTex(p.arq[0], { cy: 1 }, av), pegaBin(p.arq[1], av), pegaTex(p.arq[2], { cy: 1, an: 1 }, av)]); if (n !== pedido) { x[0].dispose(); x[2].dispose(); return false; }
  const velho = [U.tLand.value, U.tSky.value], vg = costaG; PICO = p; luzDoPico(p); U.tLand.value = x[0]; U.tSky.value = x[2]; costaG = criaCosta(x[1], U, p); if (LEVE) costaG.traverse(o => o.renderOrder = 1); cena.add(costaG);
  if (vg) { cena.remove(vg); rn.compile(cena, cam); vg.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); } velho.forEach(t => t && t.dispose()); try { localStorage.setItem('pl-pico', id); } catch (e) { } return true;
}
async function escolhePico(id) {
  if (PICOS[id] === PICO && !document.body.classList.contains('indo')) return; document.body.classList.add('indo'); $('#indo').textContent = 'Indo para ' + PICOS[id].nome + '…'; picosTela(id);
  try { if (await poePico(id)) { document.body.classList.remove('indo'); $('#indo').textContent = ''; menu('inicio'); } } catch (e) { pedido++; document.body.classList.remove('indo'); picosTela(); $('#indo').textContent = 'Não consegui baixar esse pico. Confira a internet e toque de novo.'; }
}
function picosTela(sel = PICO.id) { $('#pics').innerHTML = Object.values(PICOS).map(p => `<button data-pico="${p.id}" aria-pressed="${p.id === sel}"><b>${p.nome}</b><span>${p.lugar}</span><small>${p.onda}</small></button>`).join(''); for (const e of document.querySelectorAll('.onde')) e.textContent = PICO.nome + ', ' + PICO.hora; }

async function inicia() {
  let id = 'barra'; try { const q = localStorage.getItem('pl-pico'); if (PICOS[q]) id = q; } catch (e) { } $('#erro').textContent = 'Carregando ' + PICOS[id].nome;
  let done = 0; const av = () => { $('#bar u').style.transform = `scaleX(${++done / 7})`; };
  rn = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: false, powerPreference: 'high-performance', alpha: false }); if (!rn.capabilities.isWebGL2) throw Error('webgl2'); rn.outputEncoding = THREE.LinearEncoding; rn.toneMapping = THREE.NoToneMapping; rn.autoClear = false; rn.info.autoReset = true;
  if (LEVE) { const n = 256, d = new Uint8Array(n * n); let s = 7; for (let i = 0; i < d.length; i++) { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0; d[i] = (s ^ s >>> 14) >>> 24; } const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U.tRui = { value: t }; }
  cena = new THREE.Scene(); luzDoPico(PICOS[id]); cam = new THREE.PerspectiveCamera(56, 1, .08, 16000); pos = criaPos(rn);
  const [bb] = await Promise.all([pegaBin('body.b64.txt', av), ...[['water.webp', 'tWater'], ['foam.webp', 'tFoam'], ['spray.webp', 'tSpray', { an: 1 }]].map(([n, u, o]) => pegaTex(n, o, av).then(t => { U[u].value = t; })), poePico(id, av), document.fonts ? document.fonts.load('700 60px Archivo').catch(() => 0) : 0]);
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: Object.assign({}, U, { iV: { value: new THREE.Matrix4() } }), depthWrite: false, depthTest: LEVE, vertexShader: 'precision highp float;in vec3 position;uniform mat4 iV;uniform vec3 cameraPosition;out vec3 v;void main(){vec4 q=iV*vec4(position.xy,1.,1.);v=q.xyz/q.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'precision highp float;' + LUZ + 'in vec3 v;out vec4 o;void main(){vec3 d=normalize(v);vec3 c=sky(vec3(d.x,max(d.y,.0005),d.z),0.);float m=dot(d,SUN);c+=uES*vec3(.0752,.0911,.119)*(3.2*exp(-(1.-m)*900.)+.9*exp(-(1.-m)*90.));c+=vec3(1.,.80,.52)*150.*smoothstep(.99993,.99997,m);o=vec4(c,9000.);}' })); ceu.frustumCulled = false; ceu.renderOrder = LEVE ? 4 : -10; /* no celular o ceu entra por ultimo e so pinta onde nada tapou */ ceu.onBeforeRender = () => ceu.material.uniforms.iV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); cena.add(ceu);
  mar = criaAgua(U); cena.add(mar); S = criaSurfista(bb, U); cena.add(S.root); spray = criaSpray(U); cena.add(spray.m); rastro = criaRastro(); cena.add(rastro.m);
  for (const k in S.boards) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = k === 'longboard' ? '#5a1d12' : '#12383d'; g.textAlign = 'center'; g.font = '700 74px Archivo, sans-serif'; g.font = '800 104px Archivo, sans-serif'; g.fillText('SURFIO', 256, 165); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; S.boards[k].u.tLogo.value = t; }
  document.body.classList.toggle('toque', toque); tamanho(); addEventListener('resize', tamanho); menu('inicio'); entrada(); if (LEVE) { cam.position.set(0, 3, ZM - 8); cam.updateMatrixWorld(); mar.aquece(() => rn.compile(cena, cam)); } /* prepara as duas versoes do mar antes de jogar */ if (location.hash === '#teste') { window.T = { J, K, passo, desenha, hud, comeca, lineup, dropa, menu, novaOnda, vaca, get r() { return r; }, get w() { return w; }, set w(x) { w = x; }, get S() { return S; }, get mar() { return mar; }, get cam() { return cam; }, pos, tecla, poePico, escolhePico, setRes(x) { res = x; tamanho(); }, Q, laco, telaCamp }; } else requestAnimationFrame(t => { ult = t; laco(t); });
}
function entrada() {
  addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { pausa(!J.pausa); return; } if (e.code === 'KeyM') { $('#mudo').click(); return; } if (e.code === 'Enter' && e.repeat && document.body.dataset.tela !== 'jogo') { e.preventDefault(); return; } if (e.code === 'Enter' && document.body.dataset.tela !== 'jogo' && !(document.activeElement instanceof HTMLButtonElement && document.activeElement.offsetParent)) { const b = [...document.querySelectorAll('#' + document.body.dataset.tela + ' .go.p')].find(x => x.offsetParent); if (b) b.click(); return; } if (document.body.dataset.tela !== 'jogo' || J.pausa) return; const k = TEC[e.code]; if (k) { e.preventDefault(); tecla(k, 1); } }); addEventListener('keyup', e => { const k = TEC[e.code]; if (k) tecla(k, 0); }); addEventListener('blur', () => { K.l = K.r = K.a = K.b = 0; });
  const dedos = new Map(), bots = [...document.querySelectorAll('[data-k]')], acerta = () => { const v = new Set(dedos.values()); for (const b of bots) { const on = v.has(b.dataset.k); if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); tecla(b.dataset.k, on ? 1 : 0); } } };
  for (const b of bots) { const k = b.dataset.k, seta = k === 'l' || k === 'r'; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } dedos.set(e.pointerId, k); acerta(); }); if (seta) b.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; const o = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-k]')?.dataset.k; if (o === 'l' || o === 'r') { dedos.set(e.pointerId, o); acerta(); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { dedos.delete(e.pointerId); acerta(); }); b.addEventListener('contextmenu', e => e.preventDefault()); }
  // tela cheia: so onde o navegador deixa (no iPhone, so pelo icone na Tela de Inicio)
  const raiz = document.documentElement, podeCheia = document.fullscreenEnabled || document.webkitFullscreenEnabled, app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone, naCheia = () => document.fullscreenElement || document.webkitFullscreenElement;
  const abre = async () => { try { await (raiz.requestFullscreen || raiz.webkitRequestFullscreen).call(raiz, { navigationUI: 'hide' }); } catch (e) { } }, cheias = [...document.querySelectorAll('.cheia')], rot = () => cheias.forEach(b => b.textContent = naCheia() ? 'Sair da tela cheia' : 'Tela cheia');
  if (podeCheia && !app) { cheias.forEach(b => { b.hidden = false; b.addEventListener('click', () => naCheia() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : abre()); }); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, rot); if (toque) document.addEventListener('click', e => { if (e.target.closest('[data-go],[data-camp=agua]') && !naCheia()) abre(); }); }
  // segundo plano: pausa e cala; na volta o som retoma, menos se o jogo ficou em pausa
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(true); Som.pausa(true); } else if (!J.pausa) Som.pausa(false); });
  rn.domElement.addEventListener('webglcontextlost', () => pausa(true)); addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
  // o clique so vale no botao em que o dedo desceu: a pausa abre embaixo do dedo, e soltar apertava o que aparecesse ali (na bateria, em pe, era o de sair)
  let desceu = null; document.addEventListener('pointerdown', e => { desceu = e.target.closest?.('button'); }, true); document.addEventListener('click', e => { const a = desceu, b = e.target.closest?.('button'); desceu = null; if (e.isTrusted && e.detail && a && b && a !== b) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  $('#pa').addEventListener('pointerdown', e => { e.preventDefault(); pausa(true); });
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset; if (repetido(e)) return; if (q.pico) escolhePico(q.pico); else if (q.ir) { if (!document.body.classList.contains('indo')) { b.blur(); if (q.ir === 'inicio') { document.body.dataset.quer = ''; mostra('inicio'); } else querCamp(q.ir === 'mundial'); } } else if (q.camp) { b.blur(); acaoCamp(q.camp); } else if (q.aba) telaCamp('chave', +q.aba); else if (b.id === 'cSegue') segueCamp(); else if (b.id === 'cNovo') novoCamp(); else if (q.s) { J.surf = SURFISTAS[+q.s]; menuTela(); visual(); S.goofy = J.surf.goofy; guardado(); } else if (q.p) { J.prancha = q.p; S.prancha = q.p; menuTela(); guardado(true); } else if (q.go) { b.blur(); comeca(q.go); } else if (b.id === 'pa') pausa(true); else if (b.id === 'volta') pausa(false); else if (b.id === 'sair' || b.id === 'fimM') { const g = J.jogo; J.jogo = null; J.pausa = false; document.body.classList.remove('pausa'); Som.pausa(false); if (g && b.id === 'sair') telaCamp('chave'); else if (g) acaoCamp('inicio'); else menu(); } else if (b.id === 'fimB') { b.blur(); if (J.jogo) { J.jogo = null; telaCamp(Camp.minha(J.camp) ? 'chave' : 'etapa'); } else comeca('bateria'); } else if (b.id === 'mudo') { const m = Som.on; Som.mute(m); b.textContent = m ? 'Som desligado' : 'Som ligado'; } });
}
inicia().catch(e => { console.error(e); document.body.dataset.tela = 'erro'; $('#erro').textContent = e.message === 'webgl2' ? 'Este navegador não abriu os gráficos 3D (WebGL2). Tente no Chrome, Edge ou Safari atualizados.' : 'Não consegui carregar o jogo. Recarregue a página para tentar de novo.'; });
