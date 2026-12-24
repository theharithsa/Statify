// This isolated document runs on the existing Firebase Hosting alias.
// Accept only a small vocabulary from the canonical top-level site.
(() => {
  'use strict';
  const origin = 'https://statify.today';
  if (self === top || parent !== top || location.href !== 'https://statify-meet.web.app/measure.html') return;
  const pages = new Set(['home','studio','product','technical','settings','learning','pipeline','sdlc','privacy','terms','security']);
  const actions = new Set(['edition_preview','theme_changed','motion_changed','intro_replayed','navigation','card_preview']);
  const measurement = 'G-5KJ8C1631K';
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
  function gtag() { window.dataLayer.push(arguments); }
  function start() {
    window.dataLayer = [];
    gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied',
      ad_personalization:'denied', ad_user_data:'denied'});
    gtag('js', new Date());
    const path = page === 'home' ? '/' : page === 'studio' ? '/motion-studio' : '/docs/' + page + '.html';
    // Give the isolated frame a fixed public path as well. Some privacy
    // modes report the frame URL even with an explicit page location.
    history.replaceState(null, '', path);
    document.title = 'Statify · ' + page;
    gtag('config', measurement, {send_page_view:true, page_location:origin + path,
      statify_platform:'web', statify_surface:page,
      page_referrer:'', page_title:page, allow_google_signals:false, allow_ad_personalization_signals:false});
    load('https://js-cdn.dynatrace.com/jstag/18b1df4492a/bf12470wrz/31043cbe962360cb_complete.js',
      () => queue.splice(0).forEach(action));
    load('https://www.googletagmanager.com/gtag/js?id=' + measurement);
  }
  window.addEventListener('message', e => {
    if (e.origin !== origin || e.source !== parent || !pages.has(e.data?.page)) return;
    const name = e.data.action;
    if (!page && name === 'page_view') {
      page = e.data.page;
      start();
    } else if (!page || page !== e.data.page || !actions.has(name)) return;
    if (name !== 'page_view') gtag('event', name, {statify_surface:page, statify_platform:'web'});
    action(name);
  });
  parent.postMessage('ready', origin);
})();
