// This isolated document runs on the existing Firebase Hosting alias.
// Accept only a small vocabulary from the canonical top-level site.
(() => {
  'use strict';
  const origin = 'https://statify.today';
  if (self === top || parent !== top || location.href !== 'https://statify-meet.web.app/measure.html') return;
  const pages = new Set(['home', 'studio']);
  const actions = new Set(['edition_preview', 'theme_changed', 'motion_changed', 'intro_replayed', 'navigation']);
  const homeLinks = new Set(['test_steps', 'group_link', 'opt_in_link', 'store_link']);
  const queue = [];
  let page;
  function load(src, done) {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.src = src;
    if (done) script.onload = done;
    document.head.append(script);
  }
  function action(name) {
    try {
      const rum = window.dtrum;
      if (!rum?.enterAction || !rum.leaveAction) {
        if (queue.length < 12) queue.push(name);
        return;
      }
      const id = rum.enterAction('statify.' + page + '.' + name);
      rum.leaveAction(id);
    } catch { /* An unavailable performance service must not affect the preview. */ }
  }
  function start() {
    // The only public paths are constants. Never put the parent URL in this frame.
    history.replaceState(null, '', page === 'home' ? '/' : '/motion-studio');
    document.title = 'Statify · ' + page;
    load('https://js-cdn.dynatrace.com/jstag/18b1df4492a/bf12470wrz/31043cbe962360cb_complete.js',
      () => queue.splice(0).forEach(action));
  }
  window.addEventListener('message', e => {
    if (e.origin !== origin || e.source !== parent || !pages.has(e.data?.page)) return;
    const name = e.data.action;
    if (!page && name === 'page_view') {
      page = e.data.page;
      start();
    } else if (!page || page !== e.data.page ||
        !(actions.has(name) || (page === 'home' && homeLinks.has(name)))) return;
    action(name);
  });
  parent.postMessage('ready', origin);
})();
