(() => {
  'use strict';

  const get = selector => document.querySelector(selector);
  if (location.origin === 'https://theharithsa.github.io' && get('meta[name="statify-forward"]')) {
    location.replace('https://statify.today/motion-studio' + location.hash);
    return;
  }
  const root = document.documentElement;
  const scene = get('.atmosphere');
  const flight = window.statifyFlight;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = get('#motion');
  const replay = get('#again');
  const morning = get('#morning');
  const evening = get('#evening');
  const stage = get('.welcome');
  const beam = get('.sunbeam');
  const sheet = get('.sheet');
  const words = get('#words');
  const release = get('#release');
  const notice = get('#state');
  const controls = document.querySelectorAll('button[data-effect]');
  let onScreen = true, paused = false, blend, pendingLight = 0, air, timer;
  const moving = () => !calm.matches && !paused && !document.hidden;

  function finishBlend() {
    blend?.remove();
    blend = undefined;
    scene.classList.remove('blending');
  }

  function chooseSky(dark, animate = true) {
    const theme = dark ? 'dark' : 'light';
    if (root.dataset.theme === theme) return;
    finishBlend();
    if (animate && moving() && onScreen && stage.animate) {
      const layer = document.createElement('div');
      layer.className = 'afterglow';
      layer.style.background = getComputedStyle(dark ? scene : get('.twilight')).backgroundImage;
      scene.append(layer);
      blend = layer;
      scene.classList.add('blending');
      layer.animate([{opacity:1}, {opacity:0}], {
        duration:2400, easing:'cubic-bezier(.3,0,.2,1)'
      }).onfinish = () => { if (blend === layer) finishBlend(); };
    }
    root.dataset.theme = theme;
    morning.setAttribute('aria-pressed', !dark);
    evening.setAttribute('aria-pressed', dark);
    flight?.setEvening(dark);
  }
  morning.onclick = () => chooseSky(false);
  evening.onclick = () => chooseSky(true);
  const hour = new Date().getHours();
  chooseSky(hour < 6 || hour >= 18, false);
  replay.onclick = () => flight?.replay();

  // One pointer sample per frame, with no scroll cancellation or gesture capture.
  let pointerX, pointerY;
  function dim() {
    cancelAnimationFrame(pendingLight);
    pendingLight = 0;
    scene.removeAttribute('data-lit');
  }
  function paintLight() {
    pendingLight = 0;
    if (!moving() || !onScreen || document.body.dataset.beam === 'off') return;
    const bounds = scene.getBoundingClientRect();
    beam.style.transform = 'translate(' + (pointerX - bounds.left) + 'px,' + (pointerY - bounds.top) + 'px)';
    scene.setAttribute('data-lit', '');
  }
  stage.addEventListener('pointermove', event => {
    if (!onScreen || !moving() || document.body.dataset.beam === 'off') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!pendingLight) pendingLight = requestAnimationFrame(paintLight);
  }, {passive:true});
  for (const type of ['pointerleave', 'pointercancel']) stage.addEventListener(type, dim);
  for (const control of controls) {
    const key = control.dataset.effect;
    control.onclick = () => {
      const enabled = control.getAttribute('aria-pressed') !== 'true';
      control.setAttribute('aria-pressed', enabled);
      document.body.dataset[key] = enabled ? 'on' : 'off';
      if (key === 'wings') flight?.setBreathing(enabled);
      if (key === 'beam') {
        if (enabled) {
          pointerX = innerWidth / 2;
          pointerY = innerHeight * .38;
          paintLight();
        } else dim();
      }
    };
  }

  // No draft or example survives a page exit, including back/forward cache restores.
  function clear() {
    clearTimeout(timer);
    air?.remove();
    air = undefined;
    words.value = '';
    words.readOnly = false;
    release.disabled = true;
  }
  function done() {
    clear();
    notice.textContent = 'Your words are gone.';
  }
  words.oninput = () => {
    notice.textContent = '';
    release.disabled = !words.value.trim();
  };
  release.onclick = () => {
    if (air || !words.value.trim()) return;
    if (!moving() || !words.animate || !Intl.Segmenter) return done();
    words.readOnly = true;
    release.disabled = true;
    try {
      air = document.createElement('div');
      const duration = window.statifyRelease(words, sheet, air);
      if (!duration) return done();
      timer = setTimeout(done, duration);
    } catch { done(); }
    finally { words.value = ''; }
  };

  function sync() {
    root.dataset.motion = moving() ? 'on' : 'off';
    pause.hidden = calm.matches;
    pause.title = paused ? 'Play motion' : 'Pause motion';
    pause.setAttribute('aria-label', pause.title);
    replay.disabled = !moving();
    for (const control of controls) {
      control.disabled = !moving() && ['wings', 'beam'].includes(control.dataset.effect);
    }
    if (!moving()) {
      dim();
      finishBlend();
      if (air) done();
    }
  }
  pause.onclick = () => { paused = !paused; sync(); };
  calm.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    clear();
    notice.textContent = '';
    dim();
    finishBlend();
  });
  window.addEventListener('pageshow', sync);
  new IntersectionObserver(entries => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (!onScreen) { finishBlend(); dim(); }
  }).observe(scene);
  new IntersectionObserver(entries => {
    if (!entries[entries.length - 1].isIntersecting && air) done();
  }).observe(words);
  clear();
  sync();
  for (const element of document.querySelectorAll('.tools,.dock,#let-go')) element.hidden = false;
})();
