// Fim do descanso: só um apito curto, criado na hora. Nada toca enquanto o tempo corre,
// então a música do celular continua. Para o apito sair, a tela fica acesa durante a contagem.
const Alerta = (() => {
  const KEY = 'plano-treino-apito';
  let ctx = null, avisado = true, trava = null, quer = false, dorme = 0;
  const ligado = () => { try { return localStorage.getItem(KEY) !== 'nao'; } catch { return true; } };
  const sw = () => navigator.serviceWorker?.getRegistration();

  // O navegador só libera som depois de um toque: prepara no toque e deixa o áudio parado até o fim.
  function preparar() {
    if (!ligado()) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'transient'; } catch {} // iPhone: mistura com a música
    try { ctx ??= new AudioContext(); clearTimeout(dorme); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); dorme = setTimeout(() => ctx.suspend().catch(() => {}), 300); } catch {}
  }
  // Apito de juiz: um tom agudo com trinado. Devolve se conseguiu tocar.
  async function apito(seg = .7) {
    if (!ligado() || !ctx) return false;
    try {
      clearTimeout(dorme); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]);
      if (ctx.state !== 'running') return false;
      const t = ctx.currentTime + .02, o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), p = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 2350; l.frequency.value = 32; p.gain.value = 140; l.connect(p).connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .02); g.gain.setValueAtTime(.5, t + seg - .08); g.gain.linearRampToValueAtTime(0, t + seg);
      o.connect(g).connect(ctx.destination); for (const x of [o, l]) { x.start(t); x.stop(t + seg); }
      dorme = setTimeout(() => ctx.suspend().catch(() => {}), seg*1000 + 250); return true;
    } catch { return false; }
  }
  async function notificar(mudo) {
    try { if (document.hidden && Notification.permission === 'granted') await (await sw())?.showNotification('Descanso terminou', {body: 'Hora da próxima série.', tag: 'descanso', renotify: true, icon: 'icons/icon-192.png', ...(mudo ? {silent: true} : {vibrate: [200, 100, 200]})}); } catch {}
  }
  const limpar = async () => { try { (await (await sw())?.getNotifications({tag: 'descanso'}))?.forEach(n => n.close()); } catch {} };

  // Tela acesa só enquanto há contagem.
  async function acender() { if (!quer || trava || document.hidden) return; try { const t = await navigator.wakeLock.request('screen'); if (!quer) return t.release(); trava = t; t.addEventListener('release', () => { if (trava === t) trava = null; }); } catch {} }
  function tela(on) { quer = on; if (on) acender(); else { trava?.release().catch(() => {}); trava = null; } }
  document.addEventListener('visibilitychange', acender);

  return {
    get ligado() { return ligado(); }, preparar, apito, tela,
    alternar() { const on = !ligado(); try { localStorage.setItem(KEY, on ? 'sim' : 'nao'); } catch {} if (on) { preparar(); apito(); } },
    // Chamado a partir de um toque.
    marcar() { avisado = false; preparar(); limpar(); tela(true); try { if (Notification.permission === 'default') Notification.requestPermission(); } catch {} },
    async terminar() { if (avisado) return; avisado = true; tela(false); try { navigator.vibrate?.(200); } catch {} notificar(await apito()); },
    cancelar() { avisado = true; tela(false); }
  };
})();
