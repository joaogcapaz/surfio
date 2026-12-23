// so na versao instalavel: registro offline e o convite para instalar
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(() => {
  const app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone; if (app) return;
  const b = document.getElementById('inst'), d = document.getElementById('comoi'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1); let ev = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; }); addEventListener('appinstalled', () => { b.hidden = true; });
  if (ios) b.hidden = false;
  b.addEventListener('click', () => { if (ev) { ev.prompt(); ev = null; b.hidden = true; } else d.hidden = !d.hidden; }); d.addEventListener('click', () => { d.hidden = true; });
})();
