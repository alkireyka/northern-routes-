(() => {
  const install = document.getElementById('pwaInstall');
  const offline = document.getElementById('pwaOffline');
  const mode = window.matchMedia('(display-mode: standalone)');
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let prompt = null;
  const installed = () => mode.matches || navigator.standalone === true;
  const refreshInstall = () => { install.hidden = installed() || (!prompt && !isIOS); };
  const refreshConnection = () => { offline.hidden = navigator.onLine; };
  window.addEventListener('online', refreshConnection);
  window.addEventListener('offline', refreshConnection);
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    prompt = e;
    refreshInstall();
  });
  window.addEventListener('appinstalled', () => { prompt = null; install.hidden = true; });
  mode.addEventListener?.('change', refreshInstall);
  install.addEventListener('click', async () => {
    if (prompt) {
      const current = prompt;
      prompt = null;
      try { await current.prompt(); await current.userChoice; } catch (err) { console.warn('Install prompt unavailable',err); }
      refreshInstall();
      return;
    }
    if (!isIOS || installed()) return;
    const d = document.createElement('dialog');
    d.className = 'pwa-dialog';
    d.innerHTML = '<h2>Install Northern Routes</h2><p>Open this site in Safari, tap Share, choose Add to Home Screen, enable Open as Web App if shown, then tap Add.</p><button class="primary" type="button" autofocus>Done</button>';
    d.querySelector('button').onclick = () => d.close();
    d.addEventListener('close', () => d.remove(), {once:true});
    document.body.append(d);
    d.showModal();
  });
  refreshInstall();
  refreshConnection();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js', {scope:'./'}).catch(err => console.warn('Offline support unavailable', err));
  }
})();
