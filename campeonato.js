// Campeonato Mundial SURFIO: elenco, chave, adversario do computador, pontos, ranking e gravacao. So conta, sem tocar na pagina.
const Camp = (() => {
  // TEMPO: segundos reais da bateria; VEZES: quanto o relogio da tela corre mais (3 minutos reais aparecem como 30)
  const TEMPO = 180, VEZES = 10, VERSAO = 1, ETAPAS = ['barra', 'saladita', 'pipeline', 'teahupoo'], PRS = ['pranchinha', 'longboard'];
  // x: quanto a media de cada onda do adversario sobe com a fase. E pouco: quem chega longe na chave ja e mais forte. A primeira e mais leve, para quem esta aprendendo
  const FASES = [{ n: 'Primeira fase', c: '1ª fase', x: -.3 }, { n: 'Quartas de final', c: 'Quartas', x: -.1 }, { n: 'Semifinal', c: 'Semi', x: -.1 }, { n: 'Final', c: 'Final', x: 0 }], AVULSA = { n: 'Bateria avulsa', c: 'Avulsa', x: 0 };
  const PONTOS = [3320, 4745, 6085, 7800, 10000]; // caiu na 1a fase, nas quartas, na semi, vice, campeao
  // nv: nivel [pranchinha, longboard], em pontos na media de cada onda; forte: o pico em que ele surfa melhor
  const ELENCO = [
    { id: 'rafa', nome: 'Owen Riff', pais: 'AUS', base: 'Regular', nv: [.45, .15], forte: 'barra' },
    { id: 'nico', nome: 'Jarrah Stone', pais: 'AUS', base: 'Goofy', nv: [.40, .25], forte: 'teahupoo' },
    { id: 'mestre', nome: 'Big Z', pais: 'HAV', base: 'Goofy', nv: [.90, .90], forte: 'pipeline' },
    { id: 'tito', nome: 'Tito Guaratiba', pais: 'BRA', base: 'Regular', nv: [.70, .05], forte: 'barra' },
    { id: 'makoa', nome: 'Makoa Pali', pais: 'HAV', base: 'Regular', nv: [.60, .35], forte: 'pipeline' },
    { id: 'teanui', nome: 'Teanui Motu', pais: 'TAH', base: 'Goofy', nv: [.50, -.30], forte: 'teahupoo' },
    { id: 'banjo', nome: 'Banjo Keel', pais: 'AUS', base: 'Regular', nv: [.30, .55], forte: 'saladita' },
    { id: 'nando', nome: 'Nando Caravelas', pais: 'BRA', base: 'Goofy', nv: [.20, -.10], forte: 'barra' },
    { id: 'wes', nome: 'Wes Tamarack', pais: 'EUA', base: 'Regular', nv: [.10, -.20], forte: 'pipeline' },
    { id: 'bastien', nome: 'Bastien Landes', pais: 'FRA', base: 'Goofy', nv: [0, -.40], forte: 'barra' },
    { id: 'duarte', nome: 'Duarte Baleal', pais: 'POR', base: 'Regular', nv: [-.10, -.50], forte: 'pipeline' },
    { id: 'riaan', nome: 'Riaan Kelp', pais: 'AFS', base: 'Goofy', nv: [-.20, 0], forte: 'teahupoo' },
    { id: 'ketut', nome: 'Ketut Karang', pais: 'INA', base: 'Goofy', nv: [-.30, -.60], forte: 'teahupoo' },
    { id: 'haru', nome: 'Haru Shonan', pais: 'JPN', base: 'Regular', nv: [-.40, .40], forte: 'saladita' },
    { id: 'chava', nome: 'Chava Laguna', pais: 'MEX', base: 'Goofy', nv: [-.55, .70], forte: 'saladita' },
    { id: 'skip', nome: 'Skip Encinal', pais: 'EUA', base: 'Regular', nv: [-.70, .50], forte: 'saladita' }
  ];
  const IDS = ELENCO.map(s => s.id), POR = Object.fromEntries(ELENCO.map(s => [s.id, s]));
  // acertado para o robo de teste mediano (n/calibra.js): media e desvio da onda boa, segundos em pe e segundos entre uma onda e outra
  const RITMO = {
    pranchinha: { barra: [5.05, 1.2, 35, 10], saladita: [3.15, 1.2, 34, 8], pipeline: [4.85, 1.2, 33, 9], teahupoo: [4.85, 1.2, 33, 9] },
    longboard: { barra: [4.7, 1.2, 35, 10], saladita: [2.4, 1.2, 34, 8], pipeline: [4.55, 1.2, 33, 9], teahupoo: [4.4, 1.2, 33, 9] }
  };
  const PRIO = .3, FORTE = .35, RUIM = .2;
  // em La Saladita as notas sao baixas e um ponto pesa mais: alivio extra na primeira fase e na avulsa (n/rv_chance.js)
  // no longboard o novato pontua menos: sem isto ele passava em 1 de cada 4 primeiras fases, contra 6 de 10 na pranchinha (n/rc_ano.js). La Saladita ja tem o alivio dela, logo abaixo
  const LEVE_LB = .4;
  const LEVEZA = { saladita: [.6, .5] };
  const PAISES = { AUS: 'Austrália', HAV: 'Havaí', BRA: 'Brasil', TAH: 'Taiti', EUA: 'Estados Unidos', FRA: 'França', POR: 'Portugal', AFS: 'África do Sul', INA: 'Indonésia', JPN: 'Japão', MEX: 'México' };
  const curto = n => { const p = n.split(' '); return p[0].length < 4 && p[1].length < 4 ? n : p[0][0] + '. ' + p.slice(1).join(' '); };

  // ---------------------------------------------------------------- nota e bateria
  const cent = x => Math.round(x * 100), ordem = a => a.map(cent).sort((x, y) => y - x);
  const total = a => { const o = ordem(a); return ((o[0] || 0) + (o[1] || 0)) / 100; };
  // > 0 se a ganha: soma das duas, depois a maior nota, depois as seguintes; 0 so se tudo for igual
  function compara(a, b) { const x = ordem(a), y = ordem(b), d = (x[0] || 0) + (x[1] || 0) - (y[0] || 0) - (y[1] || 0); if (d) return d; for (let i = 0; i < Math.max(x.length, y.length); i++) { const e = (x[i] || 0) - (y[i] || 0); if (e) return e; } return 0; }
  const normal = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());
  // prio: 1 com a prioridade, -1 com ela do outro lado, 0 sem dono
  function media(id, pr, pico, fase, prio) { const s = POR[id]; return RITMO[pr][pico][0] + s.nv[PRS.indexOf(pr)] + (s.forte === pico ? FORTE : 0) + (FASES[fase] || AVULSA).x - (fase === 0 && pr === 'longboard' && !LEVEZA[pico] ? LEVE_LB : 0) - (LEVEZA[pico] && fase < 1 ? LEVEZA[pico][fase < 0 ? 1 : 0] : 0) + PRIO * prio; }
  function entra(id, pr, pico, fase, R = Math.random) { return { id, pr, pico, fase, R, t: 0, est: 'fora', prox: 4 + R() * 12, notas: [], ult: 0, tu: -99 }; }
  // o robo na agua: espera, surfa, aguarda a nota. Devolve 'dropou', 'nota' ou nada
  function tique(q, dt, prio) {
    const R = q.R, m = RITMO[q.pr][q.pico]; q.t += dt;
    if (q.est === 'fora') { if (q.t < q.prox || q.t >= TEMPO) return; const ruim = R() < RUIM; q.v = Math.min(9.9, Math.max(.3, ruim ? .5 + R() * 2.7 : media(q.id, q.pr, q.pico, q.fase, prio) + normal(R) * m[1])); q.v = Math.round(q.v * 100) / 100; q.fim = q.t + m[2] * (ruim ? .3 + R() * .5 : .85 + R() * .3); q.est = 'surfando'; return 'dropou'; }
    if (q.est === 'surfando') { if (q.t >= q.fim) { q.est = 'nota'; q.sai = q.t + 3 + R() * 2.5; } return; }
    if (q.t >= q.sai) { q.notas.push(q.v); q.ult = q.v; q.tu = q.t; q.est = 'fora'; q.prox = Math.max(q.t + .5, q.fim + m[3] * (.3 + R() * 1.4)); return 'nota'; }
  }
  const falta = q => q.est === 'surfando' ? q.fim - q.t + 5.5 : q.est === 'nota' ? q.sai - q.t : 0;
  const termina = (q, prio = 1) => { while (q.t < TEMPO || q.est !== 'fora') tique(q, .5, prio); return q.notas; };
  // prioridade de quem esta em 'eu': 1 minha, -1 do outro, 0 de ninguem. Quem dropa perde; com os dois na onda, fica com quem voltar primeiro
  const prioridade = (p, eu, ele) => eu && ele ? 0 : eu ? -1 : ele ? 1 : p;
  // bateria entre dois robos: a mesma conta da bateria ao vivo, com a prioridade trocando de lado
  function simula(a, b, pr, pico, fase, R) { const x = entra(a, pr, pico, fase, R), y = entra(b, pr, pico, fase, R); let p = 0; while (x.t < TEMPO || x.est !== 'fora' || y.est !== 'fora') { tique(x, .5, p); tique(y, .5, -p); p = prioridade(p, x.est === 'surfando', y.est === 'surfando'); } return [x.notas, y.notas]; }

  // ---------------------------------------------------------------- chave e pontos
  // guardado: v, pr, eu, s: numero de sorte, e: [{ sem: 16 ids na ordem de cabeca de chave, f: fases ja disputadas, cada uma com as notas dos dois }]
  const POS = [1, 16, 8, 9, 4, 13, 5, 12, 2, 15, 7, 10, 3, 14, 6, 11];
  // as baterias da etapa, com quem ja passou; notas null = ainda nao disputada
  function jogos(e) { let vem = POS.map(p => e.sem[p - 1]); return FASES.map((_, i) => { const l = []; for (let k = 0; k < vem.length; k += 2) { const a = vem[k], b = vem[k + 1], n = e.f[i] && e.f[i][k / 2] || null; let g = null; if (n) { const d = compara(n[0], n[1]) || e.sem.indexOf(b) - e.sem.indexOf(a); g = d > 0 ? a : b; } l.push({ a, b, n, g }); } vem = l.map(j => j.g); return l; }); }
  const atual = c => c.e[c.e.length - 1], fechada = e => e.f.length === 4, nivel = pr => (a, b) => POR[b].nv[PRS.indexOf(pr)] - POR[a].nv[PRS.indexOf(pr)];
  // em que fase cada um caiu (0 a 3) ou 4 para o campeao; so faz sentido na etapa fechada
  function quedas(e) { const q = {}; jogos(e).forEach((l, i) => { for (const j of l) { q[j.g === j.a ? j.b : j.a] = i; if (i === 3) q[j.g] = 4; } }); return q; }
  function ranking(c) {
    const l = IDS.map(id => ({ id, pts: [], tot: 0, soma: 0 })), p = Object.fromEntries(l.map(x => [x.id, x]));
    for (const e of c.e) { if (!fechada(e)) continue; const q = quedas(e); for (const x of l) { x.pts.push(PONTOS[q[x.id]]); x.tot += PONTOS[q[x.id]]; } for (const f of jogos(e)) for (const j of f) { p[j.a].soma += total(j.n[0]); p[j.b].soma += total(j.n[1]); } }
    const nv = nivel(c.pr); for (const x of l) { x.soma = Math.round(x.soma * 100) / 100; x.ord = x.pts.slice().sort((a, b) => b - a); }
    return l.sort((a, b) => { if (b.tot !== a.tot) return b.tot - a.tot; for (let i = 0; i < a.ord.length; i++) if (a.ord[i] !== b.ord[i]) return b.ord[i] - a.ord[i]; return b.soma - a.soma || nv(a.id, b.id); });
  }
  const novo = (pr, eu) => ({ v: VERSAO, pr, eu, s: Math.floor(Math.random() * 1e9), e: [{ sem: IDS.slice().sort(nivel(pr)), f: [] }] });
  // o sorteio de cada bateria sai do numero de sorte do campeonato: recarregar ou recomecar a bateria nao muda o adversario nem os outros resultados
  const sorte = (c, et, f, k) => { let s = c.s ^ Math.imul(et * 64 + f * 16 + k + 1, 0x9E3779B1); return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // a bateria que o jogador tem pela frente, ou null se ele ja saiu da etapa
  function minha(c) { const e = atual(c), i = e.f.length; if (i > 3) return null; const l = jogos(e)[i], k = l.findIndex(j => j.a === c.eu || j.b === c.eu); return k < 0 ? null : { fase: i, k, etapa: c.e.length - 1, pico: ETAPAS[c.e.length - 1], rival: l[k].a === c.eu ? l[k].b : l[k].a, ladoA: l[k].a === c.eu, sem: e.sem }; }
  // guarda a bateria do jogador e resolve as outras; se ele caiu ou foi a final, a etapa vai ate o fim. Devolve true se ele ganhou
  function fecha(c, eu, ele, R) {
    const m = minha(c), e = atual(c); if (!m) return false; let g = false;
    do { const i = e.f.length, l = jogos(e)[i]; e.f.push(l.map((j, k) => i === m.fase && k === m.k ? (m.ladoA ? [eu.slice(), ele.slice()] : [ele.slice(), eu.slice()]) : simula(j.a, j.b, c.pr, m.pico, i, R || sorte(c, m.etapa, i, k)))); if (i === m.fase) g = jogos(e)[i][m.k].g === c.eu; } while (!g && !fechada(e));
    return g;
  }
  function avanca(c) { if (!fechada(atual(c)) || c.e.length > 3) return false; const r = ranking(c); c.e.push({ sem: r.map(x => x.id), f: [] }); return true; }
  // vantagem do lider sobre id (0 se ele e o lider), etapas que faltam e se o titulo ja esta decidido (quem fica em ultimo ainda leva PONTOS[0])
  function corrida(c, id) { const r = ranking(c), x = r.find(y => y.id === id), falta = 4 - r[0].pts.length; return { lider: r[0].id, pos: r.indexOf(x) + 1, atras: r[0].tot - x.tot, frente: r[0].tot - r[1].tot, falta, decidido: r[0].tot - r[1].tot > falta * (PONTOS[4] - PONTOS[0]) }; }
  const acabou = c => c.e.length === 4 && fechada(c.e[3]);

  // ---------------------------------------------------------------- gravacao: um registro por prancha; dado estranho vale como nenhum
  const nota = x => typeof x === 'number' && x >= 0 && x <= 10, lista = a => Array.isArray(a) && a.length < 40 && a.every(nota);
  function valida(c, pr) {
    try {
      if (!c || c.v !== VERSAO || c.pr !== pr || !IDS.slice(0, 3).includes(c.eu) || !Array.isArray(c.e) || !c.e.length || c.e.length > 4) return null;
      for (const [i, e] of c.e.entries()) {
        if (!Array.isArray(e.sem) || e.sem.length !== 16 || !IDS.every(id => e.sem.includes(id)) || !Array.isArray(e.f) || e.f.length > 4 || i < c.e.length - 1 && e.f.length !== 4) return null;
        if (!e.f.every((f, k) => Array.isArray(f) && f.length === 8 >> k && f.every(n => Array.isArray(n) && n.length === 2 && n.every(lista)))) return null;
        if (e.f.length < 4 && e.f.length && !jogos(e)[e.f.length].some(j => j.a === c.eu || j.b === c.eu)) return null; // etapa aberta so existe com o jogador vivo
      } if (!Number.isInteger(c.s)) c.s = 7; return c;
    } catch (x) { return null; }
  }
  const chave = pr => 'pl-camp-' + pr;
  // sem lugar para gravar, o campeonato fica na memoria ate a pagina fechar
  const mem = {};
  const le = pr => { try { return valida(JSON.parse(mem[pr] || localStorage.getItem(chave(pr))), pr); } catch (x) { return null; } };
  const salva = c => { const s = JSON.stringify(c); try { localStorage.setItem(chave(c.pr), s); delete mem[c.pr]; return true; } catch (x) { mem[c.pr] = s; return false; } };
  const apaga = pr => { delete mem[pr]; try { localStorage.removeItem(chave(pr)); } catch (x) { } };
  return { TEMPO, VEZES, ETAPAS, FASES, AVULSA, PONTOS, ELENCO, IDS, POR, PAISES, RITMO, curto, total, compara, entra, tique, prioridade, falta, termina, simula, jogos, atual, fechada, quedas, ranking, novo, sorte, minha, fecha, corrida, avanca, acabou, valida, le, salva, apaga, chave };
})();
if (typeof module !== 'undefined') module.exports = Camp;
