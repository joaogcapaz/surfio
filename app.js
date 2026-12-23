// so na versao instalavel: registro offline, versao nova e o convite para instalar
if ('serviceWorker' in navigator) (async () => {
  // procura versao nova ao abrir e ao voltar do segundo plano (no iPhone o app volta de onde parou, sem abrir de novo). Quando ela termina de baixar, recarrega, mas so na tela inicial: nunca no meio do jogo
  const s = navigator.serviceWorker, tinha = !!s.controller; let nova = false, t = Date.now(); const troca = () => { if (nova && document.body.dataset.tela === 'inicio' && !document.body.classList.contains('indo')) { nova = false; location.reload(); } };
  s.addEventListener('controllerchange', () => { if (tinha) { nova = true; troca(); } }); new MutationObserver(troca).observe(document.body, { attributes: true, attributeFilter: ['data-tela', 'class'] });
  const r = await s.register('sw.js'); if (!r) return; const ve = () => r.update().catch(() => { }); if (tinha) ve(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - t > 6e4) { t = Date.now(); ve(); } });
})().catch(() => { });
(() => {
  const app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone; if (app) return;
  const b = document.getElementById('inst'), d = document.getElementById('comoi'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1); let ev = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; }); addEventListener('appinstalled', () => { b.hidden = true; });
  if (ios) b.hidden = false;
  b.addEventListener('click', () => { if (ev) { ev.prompt(); ev = null; b.hidden = true; } else d.hidden = !d.hidden; }); d.addEventListener('click', () => { d.hidden = true; });
})();
