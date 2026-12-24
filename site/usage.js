// Only this local script runs alongside the writing space. No third-party
// script can inspect this document, and no form, link or URL content crosses.
(() => {
  'use strict';
  const control = document.querySelector('#usage');
  if (!control || location.origin !== 'https://statify.today' || self !== top) return;
  const host = 'https://statify-meet.web.app';
  const key = 'statify.usage';
  const privateBrowser = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack].some(v => v === '1' || v === 'yes');
  const pages = new Map([['/', 'home'], ['/index.html', 'home'],
    ['/motion-studio', 'studio'], ['/motion-studio.html', 'studio']]);
  for (const name of ['product', 'technical', 'settings', 'learning', 'pipeline', 'sdlc', 'privacy', 'terms', 'security']) {
    pages.set('/docs/' + name + '.html', name);
  }
  const page = pages.get(location.pathname);
  let frame, ready = false, enabled = false;
  const read = () => {
    try { return !privateBrowser && localStorage.getItem(key) !== 'off'; }
    catch { return false; }
  };
  function stop() {
    ready = false;
    frame?.remove();
    frame = null;
  }
  function send(action) {
    if (enabled && ready && read()) frame?.contentWindow?.postMessage({page, action}, host);
  }
  function update() {
    enabled = read();
    control.hidden = false;
    control.disabled = privateBrowser;
    control.setAttribute('aria-checked', String(enabled));
    control.textContent = privateBrowser ? 'Analytics off in browser' : 'Analytics ' + (enabled ? 'on' : 'off');
    control.title = enabled ? 'Turn off usage analytics on this browser' : 'Turn on usage analytics on this browser';
    if (!enabled || !page) return stop();
    if (frame) return;
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'Site measurement';
    frame.referrerPolicy = 'no-referrer';
    frame.sandbox = 'allow-scripts allow-same-origin';
    frame.src = host + '/measure.html';
    document.body.append(frame);
  }
  window.addEventListener('message', e => {
    if (e.origin !== host || !frame || e.source !== frame.contentWindow || ready || e.data !== 'ready') return;
    ready = true;
    send('page_view');
  });
  control.addEventListener('click', () => {
    try { localStorage.setItem(key, enabled ? 'off' : 'on'); }
    catch {
      stop();
      enabled = false;
      control.textContent = 'Analytics off · storage unavailable';
      control.setAttribute('aria-checked','false');
      control.disabled = true;
      return;
    }
    update();
  });
  document.addEventListener('click', e => {
    const action = e.target.closest?.('#theme,#motion,#again,#morning,#evening,.clock,#switcher button,.tour a,.docs,[data-format]');
    if (!action || !e.isTrusted) return;
    if (action.matches('#theme')) send('theme_changed');
    else if (action.matches('#motion')) send('motion_changed');
    else if (action.matches('#again')) send('intro_replayed');
    else if (action.matches('[data-format]')) send('card_preview');
    else if (action.matches('.tour a,.docs')) send('navigation');
    else send('edition_preview');
  });
  addEventListener('storage', e => { if (!e.key || e.key === key) update(); });
  addEventListener('pagehide', stop);
  addEventListener('pageshow', update);
  update();
})();
