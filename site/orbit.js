/* Canvas port of Statify Android's Orbit.java. The layout owns the canvas size. */
(() => {
  'use strict';

  const TURN = Math.PI * 2;
  const POINTS = 52;
  const LAST = POINTS - 1;

  // Factor out the fixed spatial phase. Each wave then needs one trig pair per line.
  class Wave {
    constructor(frequency, open = false) {
      this.sin = new Float32Array(POINTS);
      this.cos = new Float32Array(POINTS);
      for (let i = 0; i < POINTS; i++) {
        const t = open ? i / LAST - .5 : i / POINTS;
        this.sin[i] = Math.sin(TURN * frequency * t);
        this.cos[i] = Math.cos(TURN * frequency * t);
      }
    }
    shift(angle) {
      this.a = Math.cos(angle);
      this.b = Math.sin(angle);
    }
    at(i) {
      return this.sin[i] * this.a + this.cos[i] * this.b;
    }
  }

  const unit = new Wave(1);

  class Artwork {
    constructor(edition, history) {
      this.history = history;
      this.offset = edition * .47;
      this.lobes = new Wave(history ? 1.3 + .14 * edition : 2 + edition, history);
      this.folds = new Wave(history ? 2.7 : 3, history);
      this.drift = new Wave(history ? 1 : 2, history);
      this.x = new Float32Array(POINTS);
      this.y = new Float32Array(POINTS);
    }

    draw(ctx, phase, color) {
      const { width, height } = ctx.canvas;
      const scale = Math.min(height, width / 1.35) / 224;
      if (!scale) return;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      if (!this.history) ctx.scale(scale, scale);
      const count = this.history ? 22 : Math.max(14, Math.min(31, Math.round(scale * 14)));
      ctx.lineWidth = this.history ? Math.max(1, height / 175) : Math.max(.76, 1 / scale);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (let k = 0; k < count; k++) {
        const u = 2 * k / (count - 1) - 1;
        if (this.history) this.ribbon(phase + this.offset, u, width, height);
        else this.contour(phase + this.offset, u);
        this.appendContour(ctx);
      }
      ctx.stroke();
      ctx.restore();
    }

    contour(p, u) {
      const { x, y, lobes, folds, drift } = this;
      const radius = 57 + 24 * u;
      const amplitude = 11 + 3 * Math.sin(2 * p + u);
      const dx = 8 * Math.sin(2 * p + u);
      const dy = 3 * Math.cos(3 * p + u);
      lobes.shift(1.6 * u - p);
      folds.shift(2 * p - 1.1 * u);
      drift.shift(p + 1.25 * u);
      const bend = 2 * p + 1.1 * u;
      const bendX = Math.cos(bend), bendY = Math.sin(bend);
      for (let i = 0; i < POINTS; i++) {
        const r = radius + amplitude * lobes.at(i) + 6 * folds.at(i);
        x[i] = 1.23 * (r * unit.cos[i] + 8 * drift.at(i)) + dx;
        y[i] = r * unit.sin[i] + 8 * (drift.cos[i] * bendX - drift.sin[i] * bendY) + dy;
      }
    }

    ribbon(p, u, width, height) {
      const { x, y, lobes, folds, drift } = this;
      lobes.shift(p + 1.05 * u);
      folds.shift(2 * u - 2 * p + Math.PI / 2);
      drift.shift(3 * p + 3 * u);
      for (let i = 0; i < POINTS; i++) {
        const t = 2 * i / LAST - 1;
        x[i] = t * width * .49;
        y[i] = height * (1 - t * t) *
          (20 * u + 40 * lobes.at(i) + 22 * folds.at(i) + 8 * drift.at(i)) / 190;
      }
    }

    appendContour(ctx) {
      const { x, y, history } = this;
      if (history) ctx.moveTo(x[0], y[0]);
      else ctx.moveTo((x[LAST] + x[0]) / 2, (y[LAST] + y[0]) / 2);
      for (let i = 0; i < POINTS; i++) {
        const next = i === LAST ? (history ? LAST : 0) : i + 1;
        ctx.quadraticCurveTo(x[i], y[i], (x[i] + x[next]) / 2, (y[i] + y[next]) / 2);
      }
      if (!history) ctx.closePath();
    }
  }

  // Static orbit for legacy samples. The current Android preview supplies its own wings.
  window.drawStatifyOrbit = (canvas, slot, ink) => {
    new Artwork(slot, false).draw(canvas.getContext('2d'), 0, ink);
  };

  function start() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const items = new Map();
    const visible = new Set();
    let frame = 0;
    let lastTime = null;

    function paint(time) {
      frame = 0;
      if (document.hidden) return;
      const move = !reduced.matches && document.documentElement.dataset.motion !== 'off';
      const elapsed = lastTime === null ? 0 : time - lastTime;
      let active = false;
      for (const item of visible) {
        const style = getComputedStyle(item.canvas);
        if (style.visibility !== 'visible' || !item.width || !item.height) continue;
        const { canvas, art, ctx } = item;
        const width = Math.round(item.width * devicePixelRatio);
        const height = Math.round(item.height * devicePixelRatio);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        if (move) {
          if (canvas.paintWings) {
            // The wing paths use different frequencies and share no orbit seam.
            item.seconds = (item.seconds ?? 1) + Math.min(60,elapsed) / 1000;
          } else {
            const duration = art.history ? 10500 : 8800;
            item.phase = (item.phase + elapsed * TURN / duration) % TURN;
          }
          active = true;
        }
        if (canvas.paintWings) canvas.paintWings(ctx,item.seconds ?? 1);
        else art.draw(ctx, item.phase, style.color);
      }
      lastTime = active ? time : null;
      if (active) requestPaint();
    }

    function requestPaint() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }

    const viewport = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = items.get(entry.target);
        if (!item) continue;
        if (entry.isIntersecting) visible.add(item);
        else visible.delete(item);
      }
      requestPaint();
    });

    const sizes = new ResizeObserver(entries => {
      for (const entry of entries) {
        const item = items.get(entry.target);
        if (!item) continue;
        item.width = entry.contentRect.width;
        item.height = entry.contentRect.height;
      }
      requestPaint();
    });

    function sync() {
      for (const [canvas, item] of items) {
        if (canvas.isConnected && canvas.hasAttribute('data-orbit')) continue;
        visible.delete(item);
        sizes.unobserve(canvas);
        viewport.unobserve(canvas);
        items.delete(canvas);
      }
      for (const canvas of document.querySelectorAll('canvas[data-orbit]')) {
        let item = items.get(canvas);
        if (!item) {
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          item = { canvas, ctx, phase: 0 };
          items.set(canvas, item);
          sizes.observe(canvas);
          viewport.observe(canvas);
        }
        const history = canvas.dataset.orbit === 'history';
        const slot = Number(history ? canvas.dataset.slot : canvas.dataset.orbit) & 3;
        if (!item.art || slot !== item.slot || history !== item.art.history) {
          item.slot = slot;
          item.art = new Artwork(slot, history);
        }
      }
      requestPaint();
    }

    new MutationObserver(sync).observe(document.documentElement, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ['data-orbit', 'data-slot', 'class', 'hidden', 'data-theme', 'data-motion']
    });
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
      requestPaint();
    });
    reduced.addEventListener('change', requestPaint);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', requestPaint);
    document.addEventListener('transitionend', requestPaint);
    window.addEventListener('resize', requestPaint);
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
