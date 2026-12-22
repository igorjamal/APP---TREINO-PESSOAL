// Aviso de fim do descanso, inclusive com a tela bloqueada, sem servidor.
// O navegador congela os cronômetros de um app em segundo plano, mas continua tocando áudio.
// Por isso cada descanso vira um áudio: quase silêncio pelo tempo da pausa e três bipes no fim.
const Alerta = (() => {
  const KEY = 'plano-treino-aviso', RATE = 8000, BIPES = 1.6;
  let som = null, url = '', fim = 0, avisado = true, ctx = null;
  const ligado = () => { try { return localStorage.getItem(KEY) !== 'nao'; } catch { return true; } };
  const sw = () => navigator.serviceWorker?.getRegistration();

  function wav(seg) {
    const mudo = Math.round(seg*RATE), n = mudo + Math.round(BIPES*RATE), b = new DataView(new ArrayBuffer(44 + n));
    const txt = (o, s) => [...s].forEach((c, i) => b.setUint8(o+i, c.charCodeAt(0)));
    txt(0, 'RIFF'); b.setUint32(4, 36+n, true); txt(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, RATE, true); b.setUint32(28, RATE, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); txt(36, 'data'); b.setUint32(40, n, true);
    for (let i = 0; i < n; i++) {
      let v = i % 2; // inaudível
      if (i >= mudo) { const t = (i-mudo)/RATE, p = t % .5; if (p < .3) v = Math.round(100 * Math.sin(2*Math.PI*660*t) * Math.min(1, p/.01, (.3-p)/.08)); }
      b.setUint8(44+i, 128+v);
    }
    return new Blob([b.buffer], {type: 'audio/wav'});
  }

  async function notificar() {
    try { if (document.hidden && Notification.permission === 'granted') await (await sw())?.showNotification('Descanso terminou', {body: 'Hora da próxima série.', tag: 'descanso', renotify: true, icon: 'icons/icon-192.png', vibrate: [200, 100, 200]}); } catch {}
  }
  const limparNotificacao = async () => { try { (await (await sw())?.getNotifications({tag: 'descanso'}))?.forEach(n => n.close()); } catch {} };

  function bip() {
    try { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 660; g.gain.setValueAtTime(.15, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+.6); o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+.6); } catch {}
  }

  // Chamado quando o tempo acaba, pelo cronômetro da tela ou pelo próprio áudio; só vale uma vez.
  function terminar() {
    if (avisado) return; avisado = true;
    if (!som || som.paused) bip(); // o áudio não tocou: bipe comum
    try { navigator.vibrate?.(200); } catch {}
    notificar();
  }

  function tocar(seg) {
    if (!ligado()) return;
    if (!som) {
      som = new Audio();
      som.addEventListener('timeupdate', () => { if (fim && som.currentTime >= fim) terminar(); });
      som.addEventListener('ended', soltar);
    }
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(wav(seg)); fim = seg; som.src = url;
    som.play().catch(() => {});
    try { navigator.mediaSession.metadata = new MediaMetadata({title: 'Descanso', artist: 'Meu plano de treino', artwork: [{src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png'}]}); } catch {}
  }
  function soltar() {
    fim = 0;
    if (som) { som.pause(); som.removeAttribute('src'); som.load(); }
    if (url) URL.revokeObjectURL(url); url = '';
    try { navigator.mediaSession.metadata = null; } catch {}
  }

  return {
    get ligado() { return ligado(); },
    alternar() { const on = !ligado(); try { localStorage.setItem(KEY, on ? 'sim' : 'nao'); } catch {} if (on) this.pedir(); else soltar(); },
    pedir() { try { if (Notification.permission === 'default') Notification.requestPermission(); } catch {} },
    // Precisa ser chamado a partir de um toque, senão o navegador bloqueia o áudio.
    marcar(seg) { avisado = false; try { ctx ??= new AudioContext(); ctx.resume(); } catch {} limparNotificacao(); if (ligado()) this.pedir(); tocar(Math.max(0, seg)); },
    terminar,
    cancelar() { avisado = true; soltar(); }
  };
})();
