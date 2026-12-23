// Som sintetizado: mar ao fundo, espumeiro, vento, borda cortando a agua, mergulho. Sem musica.
const Som = (() => {
  let c, out, n = {}, on = true;
  const noise = (sec, brown) => { const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .025 * w) / 1.025; d[i] = l * 3.4; } else d[i] = w; } return b; };
  const loop = (buf, type, f, q) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(n.lp); s.start(0, Math.random() * 2); return { g: g.gain, f: fl.frequency }; };
  const volta = () => { const q = c.resume(); if (q) q.catch(() => { }); }; // no iPhone, depois de uma ligacao, o estado fica 'interrupted'
  return {
    get on() { return on; },
    start() { if (c) { if (c.state !== 'running') volta(); return; } try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } out = c.createGain(); out.gain.value = on ? .8 : 0; const cp = c.createDynamicsCompressor(); n.lp = c.createBiquadFilter(); n.lp.type = 'lowpass'; n.lp.frequency.value = 16000; n.lp.connect(cp); cp.connect(out); out.connect(c.destination); const B = noise(5, 1), W = noise(4, 0); n.W = W; n.mar = loop(B, 'lowpass', 420); n.esp = loop(B, 'lowpass', 900); n.chi = loop(W, 'highpass', 3200); n.ven = loop(W, 'bandpass', 700, .5); n.bor = loop(W, 'bandpass', 2400, .6); },
    set(v) { if (!c) return; const t = c.currentTime, k = (p, x) => p.setTargetAtTime(x, t, .08); k(n.mar.g, .55 + .15 * Math.sin(t * .4)); k(n.esp.g, v.esp * 1.5); k(n.chi.g, v.esp * .07); k(n.ven.g, Math.min(.12, v.vel * .006)); k(n.ven.f, 500 + v.vel * 45); k(n.bor.g, v.bor * .16); k(n.bor.f, 1500 + v.vel * 130); k(n.lp.frequency, v.sub ? 260 : v.tubo ? 2600 : 16000); },
    hit(f, len, g) { if (!c) return; const s = c.createBufferSource(), fl = c.createBiquadFilter(), a = c.createGain(), t = c.currentTime; s.buffer = n.W; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(180, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .02); a.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(fl); fl.connect(a); a.connect(n.lp); s.start(t, Math.random() * 2); s.stop(t + len); },
    buzina(k) { if (!c) return; for (let i = 0; i < k; i++) for (const f of [311, 415]) { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * .55; o.type = 'sawtooth'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .03); g.gain.setValueAtTime(.05, t + .38); g.gain.linearRampToValueAtTime(0, t + .45); o.connect(g); g.connect(n.lp); o.start(t); o.stop(t + .5); } },
    mute(v) { on = !v; if (out) out.gain.setTargetAtTime(on ? .8 : 0, c.currentTime, .03); },
    pausa(v) { if (c) v ? c.suspend().catch(() => { }) : volta(); }
  };
})();
