// Decorative fields are drawn from local geometry and published sample copy only.
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const moving = () => !document.hidden && !reduce.matches && root.dataset.motion !== 'off';
  const get = selector => document.querySelector(selector);
  const {sin, cos, PI} = Math;
  const turn = 2 * PI;
  const sky = get('.atmosphere');
  const beam = get('.sunbeam');
  const themes = get('#themes');
  const choices = [...themes.querySelectorAll('button')];
  const bloom = get('.bloom canvas');
  const line = get('.bloom p');
  const readings = [
    // Reviewed for either edition. Order matches the six theme controls.
    'This hour asks nothing of you.',
    'Who makes you feel braver simply by being there?',
    'Which opinion have you changed in the last few years?',
    'A day can be worth keeping for a single conversation.',
    'Two feelings can share a room without agreeing.',
    'What would make the next ten minutes a little easier?'
  ];
  const petals = [7, 5, 11, 4, 8, 12];
  let selected = 0, sentence, hoverFrame;
  const active = new Set();
  const drawings = new Map();

  // Six variations on a folded ring, with a smooth change of outline on each theme choice.
  // Interpolate radial distances rather than the frequency to keep every seam closed.
  const segments = 180;
  const outline = new Float32Array(segments);
  function flower(ctx, w, h, t, step) {
    const radius = Math.min(w, h) / 2;
    const phase = t * .33;
    const ease = moving() && step ? 1 - Math.exp(-step * 6) : 1;
    for (let j = 0; j < segments; j++) {
      const angle = turn * j / segments;
      const goal = cos(angle * petals[selected] + phase) * .069 + sin(angle * 3 - phase) * .028;
      outline[j] += (goal - outline[j]) * ease;
    }
    ctx.translate(w / 2, h / 2);
    ctx.lineWidth = Math.max(.6, radius * .003);
    for (let k = 0; k < 27; k++) {
      const p = k / 26;
      ctx.globalAlpha = .25 + .56 * sin(PI * p);
      ctx.rotate(.016 + .009 * sin(phase + 4*p));
      ctx.beginPath();
      for (let j = 0; j < segments; j++) {
        const angle = turn * j / segments;
        const distance = radius * (.697 + p * .18 + outline[j] * (.51 + p * .49) + .018 * sin(2*phase + 6*p + angle*2));
        ctx.lineTo(cos(angle) * distance, sin(angle) * distance);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Two woven currents, each with an independent crest and a common moving tide.
  function water(ctx, w, h, t) {
    const density = Math.max(65, Math.min(175, Math.ceil(w/8)));
    const scale = w < 560 ? .85 : 1;
    const phase = t * .44;
    ctx.lineWidth = w < 560 ? .64 : .86;
    for (let bank = 0; bank < 2; bank++) {
      const count = bank ? 23 : 30;
      for (let k = 0; k < count; k++) {
        const layer = k / count;
        ctx.globalAlpha = (.08 + .31 * sin(PI * (.16 + .84 * layer))) * (bank ? .65 : 1);
        ctx.beginPath();
        for (let j = 0; j <= density; j++) {
          const x = j / density;
          const swell = sin(turn * (x * .97 + .17*layer) + phase + 3.2*bank);
          const curl = cos(turn * (x * 1.86 - .15*layer) - phase*.76 + 1.3*bank);
          const lift = .12 * cos(turn * x + .95) * sin(1.16*phase + 1.9*layer);
          const y = .49 + .54 * layer + scale * (.22*swell + .125*curl + lift);
          ctx.lineTo(x*w, y*h);
        }
        ctx.stroke();
      }
    }
  }

  // Each canvas owns its clock. Offscreen or paused scenes do no animation work.
  let frame = 0;
  function paint(now) {
    frame = 0;
    if (document.hidden) return;
    let awake = false;
    for (const [canvas, state] of drawings) {
      if (!active.has(canvas) || !state.w || !state.h) continue;
      const step = state.last ? Math.min((now - state.last) / 1000, .065) : 0;
      if (moving() && state.last && step < .026) { awake = true; continue; }
      if (moving()) {
        state.time += step;
        state.last = now;
        awake = true;
      } else state.last = 0;
      const {ctx, ratio, w, h, draw, time} = state;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = state.ink;
      draw(ctx, w, h, time, step);
    }
    if (awake) frame = requestAnimationFrame(paint);
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }
  const resize = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      const state = drawings.get(target);
      state.ratio = Math.min(2, devicePixelRatio);
      state.w = contentRect.width;
      state.h = contentRect.height;
      target.width = Math.round(state.w * state.ratio);
      target.height = Math.round(state.h * state.ratio);
    }
    schedule();
  });
  for (const canvas of document.querySelectorAll('.tides,.bloom canvas')) {
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    drawings.set(canvas, {ctx, draw:canvas === bloom ? flower : water, time:0, last:0});
    resize.observe(canvas);
  }

  function dim() {
    cancelAnimationFrame(hoverFrame);
    hoverFrame = 0;
    sky.removeAttribute('data-lit');
  }
  let x, y;
  const welcome = get('.welcome');
  welcome.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !moving() || !active.has(sky)) return;
    x = event.clientX;
    y = event.clientY;
    if (!hoverFrame) hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      const box = sky.getBoundingClientRect();
      beam.style.transform = 'translate(' + (x - box.left) + 'px,' + (y - box.top) + 'px)';
      sky.setAttribute('data-lit','');
    });
  }, {passive:true});
  for (const type of ['pointerleave','pointercancel']) welcome.addEventListener(type, dim);
  window.addEventListener('scroll', dim, {passive:true});

  themes.hidden = false;
  choices.forEach((button, i) => {
    button.onclick = event => {
      if (selected === i) return;
      choices[selected].setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      selected = i;
      sentence?.cancel();
      line.textContent = readings[i];
      if (moving() && event.detail && line.animate) {
        sentence = line.animate([{opacity:.3, transform:'translateY(8px)'}, {opacity:1, transform:'none'}],
          {duration:650, easing:'cubic-bezier(.16,1,.3,1)'});
      }
      schedule();
    };
  });

  // Fixed decorative characters. This scene never reads the writing dialog.
  const type = get('.loose-type');
  for (const [i, glyph] of [...'letitgoletitgoletitgoletitgo'].entries()) {
    const part = document.createElement('span');
    const position = (i * 23) % 100;
    part.textContent = glyph;
    part.style.setProperty('--x', (i%2 ? 100 : 0) + (i%2 ? -1 : 1) * (2 + position*.215) + '%');
    part.style.setProperty('--size', (14 + (i*17)%23) + 'px');
    part.style.setProperty('--span', (9 + i%7) + 's');
    part.style.setProperty('--start', -(i*3.37)%12 + 's');
    part.style.setProperty('--veer', (i%2 ? 1 : -1) * (12 + i%6 * 5) + 'px');
    type.append(part);
  }
  const chapters = document.querySelectorAll('#journal,.nightfall');
  const prints = get('#sharing');
  let unfolded = false;
  function finishFan() { prints.removeAttribute('data-opening'); }
  prints.addEventListener('focusin', finishFan);
  prints.addEventListener('animationend', event => {
    if (event.animationName === 'openPrints') finishFan();
  });
  function sync() {
    if (!moving() || !active.has(sky)) dim();
    if (!moving() || !active.has(bloom)) sentence?.cancel();
    if (!moving() || !active.has(prints)) finishFan();
    if (!unfolded && active.has(prints)) {
      unfolded = true;
      if (moving() && !prints.matches(':focus-within')) prints.setAttribute('data-opening', '');
    }
    for (const section of chapters) section.toggleAttribute('data-in-view', moving() && active.has(section));
    for (const [canvas, state] of drawings) {
      state.ink = getComputedStyle(canvas).color;
      if (!active.has(canvas) || !moving()) state.last = 0;
    }
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else schedule();
  }
  const observe = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (isIntersecting) active.add(target);
      else active.delete(target);
    }
    sync();
  });
  for (const node of [sky, prints, ...chapters, ...drawings.keys()]) observe.observe(node);
  new MutationObserver(sync).observe(root, {attributes:true,attributeFilter:['data-theme','data-motion']});
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow',sync);
})();
