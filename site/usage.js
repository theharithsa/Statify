// Only this local script runs alongside the writing space. No third-party
// script can inspect this document, and no form, link or URL content crosses.
(() => {
  'use strict';
  const control = document.querySelector('#usage');
  if (!control || location.origin !== 'https://statify.today' || self !== top) return;
  const notice = document.querySelector('#usage-note');
  const host = 'https://statify-meet.web.app';
  const key = 'statify.usage';
  const configured = key + '.configured';
  const privateBrowser = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack].some(v => v === '1' || v === 'yes');
  const pages = new Map([['/', 'home'], ['/index.html', 'home'],
    ['/motion-studio', 'studio'], ['/motion-studio.html', 'studio']]);
  for (const name of ['product', 'technical', 'settings', 'learning', 'pipeline', 'sdlc', 'privacy', 'terms', 'security']) {
    pages.set('/docs/' + name + '.html', name);
  }
  const page = pages.get(location.pathname);
  let frame, ready = false, enabled = false;
  // The marker distinguishes a new browser from a withdrawn preference. At
  // quota, removing the existing 'on' value costs no extra storage.
  let pending = false, channel;
  try { pending = sessionStorage.getItem(key) === 'off'; } catch {}
  function rememberWithdrawal() {
    pending = true;
    try { sessionStorage.setItem(key, 'off'); } catch {}
  }
  function saveOff() {
    try {
      try { localStorage.setItem(key, 'off'); }
      catch {
        if (localStorage.getItem(configured) !== '1') return false;
        localStorage.removeItem(key);
      }
      const value = localStorage.getItem(key);
      return value === 'off' || (value === null && localStorage.getItem(configured) === '1');
    } catch { return false; }
  }
  function preference() {
    if (privateBrowser) return 'private';
    if (pending) {
      if (!saveOff()) return 'pending';
      pending = false;
      try { sessionStorage.removeItem(key); } catch {}
    }
    try {
      if (localStorage.getItem(key) === null && localStorage.getItem(configured) === null) {
        localStorage.setItem(key, 'on');
      }
      if (localStorage.getItem(key) !== 'on') return 'off';
      // A readable but read-only store must not start measurement.
      localStorage.setItem(configured, '1');
      return localStorage.getItem(configured) === '1' ? 'on' : 'blocked';
    } catch { return 'blocked'; }
  }
  function stop() {
    ready = false;
    frame?.remove();
    frame = null;
  }
  function send(action) {
    if (!enabled || !ready) return;
    if (preference() !== 'on') return update();
    frame?.contentWindow?.postMessage({page, action}, host);
  }
  function update(state = preference()) {
    enabled = state === 'on';
    control.hidden = notice.hidden = false;
    control.disabled = !['on', 'off'].includes(state);
    control.setAttribute('aria-checked', String(enabled));
    control.textContent = 'Analytics ' + (enabled ? 'on' : 'off');
    notice.textContent = {
      on: page ? 'On by default. Switch off for this browser.' : 'Applies to the site. This page is never measured.',
      off: 'Off for this browser.',
      private: 'Your browser privacy setting keeps analytics off.',
      blocked: 'Analytics needs writable browser storage.',
      pending: 'Off in this tab. Your browser could not save the change.'
    }[state];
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
  // If even removal is denied, share the withdrawal with other open tabs.
  // Keep it across page restores and try to persist it once storage recovers.
  try {
    channel = new BroadcastChannel(key);
    channel.onmessage = e => {
      if (e.data !== 'off') return;
      rememberWithdrawal();
      update();
    };
  } catch {}
  control.addEventListener('click', () => {
    if (enabled) {
      stop();
      if (!saveOff()) {
        rememberWithdrawal();
        channel?.postMessage('off');
        return update('pending');
      }
    } else {
      try { localStorage.setItem(key, 'on'); }
      catch { return update('blocked'); }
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
  addEventListener('storage', e => { if (!e.key || e.key === key || e.key === configured) update(); });
  addEventListener('pagehide', stop);
  addEventListener('pageshow', () => update());
  addEventListener('online', () => { if (pending) update(); });
  update();
})();
