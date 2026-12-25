/* Statify’s four C3 wings, traced as moving contour lines above a ripple. */
(() => {
  'use strict';

  const canvas = document.getElementById('flight');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const { sin, cos, PI } = Math;
  const turn = PI * 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const studio = document.body.classList.contains('studio');
  let breathing = true;
  let visible = false, paused = false, evening = false;
  let frame = 0, time = 0, last = null, dusk = 0;

  // Generate one reusable paper texture. Its pixels never animate.
  const field = document.querySelector('.atmosphere');
  const tile = document.createElement('canvas');
  tile.width = tile.height = 180;
  const pen = tile.getContext('2d');
  const noise = pen.createImageData(180, 180);
  for (let i = 0; i < noise.data.length; i += 4) {
    const grey = Math.random() < .5 ? 0 : 255;
    noise.data.fill(grey, i, i + 3);
    noise.data[i + 3] = Math.random() * 150;
  }
  pen.putImageData(noise, 0, 0);
  document.body.style.setProperty('--grain', 'url(' + tile.toDataURL() + ')');

  let inView = false;
  // No scroll interception. Use the latest scroll position on the next paint only.
  const mist = field.querySelector('.mist');
  let depth = 0, pending = 0;
  function positionLayers() {
    pending = 0;
    const canMove = !paused && !reduced.matches && root.dataset.motion !== 'off';
    if (canMove && (!inView || document.hidden)) return;
    depth = canMove ? Math.max(0, Math.min(1, scrollY / Math.max(innerHeight, 1))) : 0;
    mist.style.transform = depth ? 'translateY(' + depth * 36 + 'px)' : '';
  }
  addEventListener('scroll', () => {
    if (!pending && inView && !document.hidden && !paused && !reduced.matches &&
        root.dataset.motion !== 'off') pending = requestAnimationFrame(positionLayers);
  }, {passive:true});
  function drift() {
    if (pending) cancelAnimationFrame(pending);
    positionLayers();
    field.classList.toggle('moving', inView && !document.hidden && !paused &&
      !reduced.matches && root.dataset.motion !== 'off');
  }
  new IntersectionObserver(entries => {
    inView = entries[entries.length - 1].isIntersecting;
    drift();
    if (!inView && started) complete();
  }).observe(field);

  const heading = document.querySelector('#promise');
  let firstVisit = true, started = false;
  try { firstVisit = studio || !sessionStorage.getItem('statify-arrived'); } catch { /* Page lifetime only. */ }
  const entrances = new Set();
  let trace = 1;
  function complete() {
    trace = 1;
    for (const animation of entrances) animation.cancel();
    entrances.clear();
  }
  function arrive(moving, replay = false) {
    started = true;
    try { if (!studio) sessionStorage.setItem('statify-arrived', '1'); } catch { /* Optional. */ }
    if (!moving || !heading?.animate || (!replay && (!firstVisit || location.hash || scrollY > 0))) return;
    const words = heading.textContent.trim().split(' ');
    const fragment = document.createDocumentFragment();
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.textContent = word;
      if (i) fragment.append(' ');
      fragment.append(span);
      const effect = span.animate([
        {opacity:0,transform:'translateY(.55em)'}, {opacity:1,transform:'translateY(0)'}
      ], {delay:(studio ? 1350 : 140) + i * 130, duration:1100, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'});
      entrances.add(effect);
      effect.onfinish = () => entrances.delete(effect);
    });
    heading.replaceChildren(fragment);
    for (const [index, element] of document.querySelectorAll('.welcome p,.beta-pair,.beta-return').entries()) {
      const effect = element.animate([
        {opacity:0, transform:'translateY(10px)'}, {opacity:1, transform:'translateY(0)'}
      ], {duration:850, delay:(studio ? 1910 : 650) + index * 140, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'});
      entrances.add(effect);
      effect.onfinish = () => entrances.delete(effect);
    }
    trace = studio ? 0 : .14;
  }
  // Each subpath starts at the body, so the same dash traces both wings outwards.
  function contour(length) {
    if (trace < 1) ctx.setLineDash([length * (1 - (1 - trace) ** 2), length + 1]);
    ctx.stroke();
    if (trace < 1) ctx.setLineDash([]);
  }

  // A single edge is a family of cubic curves. The trailing edge flexes
  // after the leading edge, with the largest change at the far tip.
  function wings(side) {
    ctx.save();
    ctx.scale(side, 1);
    const phase = time * .95 + side * .16;
    const lift = sin(phase) * (studio ? 1 : 1.22);
    const beat = lift + .28 * sin(2 * phase - .55);
    const flex = sin(phase - .95) * 8;
    ctx.rotate(.08 * side + .067 * beat + .02 * dusk);
    ctx.scale(.925 + .083 * cos(phase + .25) - .05 * dusk, 1);

    // The pointed upper wing folds back on itself before it meets the body.
    ctx.beginPath();
    for (let k = 0; k < 25; ++k) {
      const u = k / 24;
      const curl = sin(u * PI);
      const billow = curl * (9 + 6 * sin(phase + 4*u));
      const x = 226 - 95*u + 7*curl + 9*beat;
      const y = -124 + 41*u + 11*beat + billow;
      ctx.moveTo(5 + 47*u, -5 - 41*u);
      ctx.bezierCurveTo(
        32 + 29*u, -129 + 58*u - billow,
        156 - 61*u, -141 + 56*u + billow + 12*beat,
        x, y
      );
      ctx.bezierCurveTo(
        x - 25 + 4*u, y + 33 - 19*u,
        222 - 82*u + flex, -53 - 11*u + 8*beat,
        143 - 41*u, -37 - 20*u + 7*beat
      );
      ctx.bezierCurveTo(
        83 - 10*u, -25 - 41*u + flex - billow,
        53 + 24*u, -44 - 7*u + billow,
        5 + 47*u, -5 - 41*u
      );
    }
    contour(690);

    // A shorter, rounder loop beneath it opens on the return stroke.
    ctx.beginPath();
    for (let k = 0; k < 17; ++k) {
      const u = k / 16;
      const bow = sin(u * PI) * (9 + 5*sin(phase + 4*u));
      const x = 165 - 63*u + flex;
      const y = 44 - 19*u + 6*beat;
      ctx.moveTo(8 + 50*u, 1 + 19*u);
      ctx.bezierCurveTo(
        48 + 22*u, -34 + 42*u - bow,
        x + 43 - 22*u, -39 + 52*u + bow, x, y
      );
      ctx.bezierCurveTo(
        x - 58 + 42*u, 130 - 82*u + 5*beat,
        77 + bow - 2*u, 23 + 4*u - bow,
        8 + 50*u, 1 + 19*u
      );
    }
    contour(465);
    ctx.beginPath();
    ctx.moveTo(1, -12);
    ctx.quadraticCurveTo(5, -54, 20 + 3*beat, -70 + .6*flex);
    contour(80);
    ctx.restore();
  }

  // Offset expanding rings. Each goes transparent before restarting.
  function water() {
    const pulse = (time * .17) % 1;
    for (let i = 0; i < 3; ++i) {
      const p = (pulse + i/3 + .1) % 1;
      ctx.globalAlpha = .53 * sin(PI * p) * trace;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18 + p*159, 2 + p*16, 0, 0, turn);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(canvas.width / 620, 0, 0, canvas.height / 350, 0, 0);
    ctx.clearRect(0, 0, 620, 350);
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.23;
    ctx.save();
    const unit = 350 / Math.max(1, canvas.clientHeight);
    ctx.translate(310 + 5*sin(time*.62), 181 - 6*sin(time*.95-.7) + 4*dusk + 13*depth*unit);
    ctx.rotate(-.02 + .022*sin(time*.66));
    wings(-1);
    wings(1);
    ctx.restore();
    ctx.save();
    ctx.translate(310, 313 + 5*depth*unit);
    water();
    ctx.restore();
  }

  function paint(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const moving = !paused && !reduced.matches && root.dataset.motion !== 'off';
    if (!started) arrive(moving);
    if (!moving) complete();
    const delta = last === null ? 0 : Math.min((now - last) / 1000, .05);
    if (moving && (breathing || trace < 1)) {
      trace = Math.min(1, trace + delta / 1.2);
      if (breathing) time += delta;
      // Ease from the current pose even if the reader reverses direction.
      dusk += (Number(evening) - dusk) * (1 - Math.exp(-delta * 6));
    } else {
      dusk = Number(evening);
    }
    last = moving ? now : null;
    draw();
    if (moving && (breathing || trace < 1)) frame = requestAnimationFrame(paint);
  }

  function sync() {
    drift();
    if (started && (document.hidden || !visible || paused || reduced.matches ||
        root.dataset.motion === 'off')) complete();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = null;
    if (visible && !document.hidden) paint(performance.now());
  }

  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(canvas);
  new IntersectionObserver(entries => {
    if (!entries[entries.length - 1].isIntersecting && started) complete();
  }).observe(heading);
  document.querySelector('.welcome').addEventListener('focusin', complete);
  new ResizeObserver(([entry]) => {
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(entry.contentRect.width * ratio);
    const height = Math.round(entry.contentRect.height * ratio);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    sync();
  }).observe(canvas);
  new MutationObserver(sync).observe(root, {
    attributes: true, attributeFilter: ['data-theme', 'data-motion']
  });
  reduced.addEventListener('change', sync);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  // A paused canvas must still pick up the final ink after a theme fade.
  document.addEventListener('transitionend', event => {
    if (event.propertyName === 'color' && !frame) sync();
  });

  window.statifyFlight = {
    setEvening(value) { if (started) complete(); evening = Boolean(value); sync(); },
    setPaused(value) { paused = Boolean(value); sync(); },
    setBreathing(value) { breathing = Boolean(value); sync(); },
    replay() {
      if (!visible || paused || reduced.matches || root.dataset.motion === 'off' || document.hidden) return;
      complete();
      arrive(true, true);
      sync();
    }
  };
})();
