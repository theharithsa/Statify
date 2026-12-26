// Only this local script runs alongside the writing space. No third-party
// script can inspect this document, and no form, link or URL content crosses.
(() => {
  'use strict';
  const control = document.querySelector('#usage');
  if (!control || location.origin !== 'https://statify.today' || self !== top) return;
  const notice = document.querySelector('#usage-note');
  const host = 'https://statify-meet.web.app';
  const key = 'statify.usage.opt-in.v1';
  const configured = key + '.configured';
  const privateBrowser = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack].some(v => v === '1' || v === 'yes');
  const pages = new Map([['/', 'home'], ['/index.html', 'home'],
    ['/motion-studio', 'studio'], ['/motion-studio.html', 'studio']]);
  const page = pages.get(location.pathname);
  let frame, ready = false, enabled = false;
  // The isolated receiver buffers 12 actions while its script loads. Reserve
  // the first for the page view. Hold only fixed labels for the current frame.
  const early = [];
  // Only a trusted activation writes an explicit "on". Preserve older withdrawals,
  // including the missing key + marker used when storage was full.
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
        // The shorter marker also works when there is no space to add a new key.
        if (localStorage.getItem(configured) === 'auto') localStorage.setItem(configured, '1');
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
      const choice = localStorage.getItem(key);
      const marker = localStorage.getItem(configured);
      if (choice !== null && choice !== 'on') return 'off';
      if (choice === null && ((marker !== null && marker !== 'auto') ||
          localStorage.getItem('statify.usage') === 'off')) return 'off';
      // Keep the default distinct from a visitor's choice. Check writability
      // before creating a frame so withdrawal is always available.
      const expected = choice === 'on' ? '1' : 'auto';
      localStorage.setItem(configured, expected);
      return localStorage.getItem(configured) === expected ? 'on' : 'blocked';
    } catch { return 'blocked'; }
  }
  function stop() {
    ready = false;
    early.length = 0;
    frame?.remove();
    frame = null;
  }
  function send(action) {
    if (!enabled || !frame) return;
    if (preference() !== 'on') return update();
    if (!ready) {
      if (early.length < 11) early.push(action);
      return;
    }
    frame?.contentWindow?.postMessage({page, action}, host);
  }
  function update(state = preference()) {
    enabled = state === 'on';
    control.hidden = notice.hidden = false;
    control.disabled = !['on', 'off'].includes(state);
    control.setAttribute('aria-checked', String(enabled));
    control.textContent = 'Usage analytics';
    notice.textContent = {
      on: page ? 'On for visits and preview controls. Your writing stays private.' : 'On for previews only. This page is never measured.',
      off: 'Off for this browser. You can still use every feature.',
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
    if ('credentialless' in frame) frame.credentialless = true;
    frame.sandbox = 'allow-scripts allow-same-origin';
    frame.src = host + '/measure.html';
    document.body.append(frame);
  }
  window.addEventListener('message', e => {
    if (e.origin !== host || !frame || e.source !== frame.contentWindow || ready || e.data !== 'ready') return;
    ready = true;
    send('page_view');
    early.splice(0).forEach(send);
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
  control.addEventListener('click', event => {
    if (!event.isTrusted || privateBrowser || control.disabled) return;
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
  // Only public sample controls. Never read labels, button values or chosen effects.
  const preview = page === 'studio' ? '#morning,#evening'
    : '.clock,#switcher button,#today .times button,.previous .pager button';
  const motion = page === 'studio' ? '#motion,.effects button[data-effect]' : '#motion';
  document.addEventListener('click', e => {
    if (!e.isTrusted || !enabled || !page) return;
    const match = selector => e.target.closest?.(selector);
    if (match('#theme')) send('theme_changed');
    else if (match(motion)) send('motion_changed');
    else if (match('#again')) send('intro_replayed');
    else if (match(preview)) send('edition_preview');
    else if (match('.tour a,.see-preview,#today .earlier,.previous .back')) send('navigation');
    // Count link activations only, never claim that someone joined or installed.
    else if (page !== 'home') return;
    else if (match('.enter,.android-link')) send('test_steps');
    else if (match('#beta-group')) send('group_link');
    else if (match('#beta-enrol')) send('opt_in_link');
    else if (match('.play-badge')) send('store_link');
  });
  addEventListener('storage', e => { if (!e.key || e.key === key || e.key === configured || e.key === 'statify.usage') update(); });
  addEventListener('pagehide', stop);
  addEventListener('pageshow', () => update());
  addEventListener('online', () => { if (pending) update(); });
  update();
})();
