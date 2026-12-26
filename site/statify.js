// Reviewed samples. The first two are today's editions. Earlier entries carry their own date.
(() => {
  'use strict';

  // Activate only after TLS and the Firebase release have both been checked.
  // Each document supplies its own fixed path. Keep fragments such as #delete-account.
  if (location.origin === 'https://theharithsa.github.io' &&
      document.querySelector('meta[name="statify-forward"]')) {
    const page = new URL(document.querySelector('link[rel=canonical]').href);
    if (page.origin === 'https://statify.today') {
      page.hash = location.hash;
      location.replace(page.href);
      return;
    }
  }

  const samples = [
    {
      "thought": "Two feelings can share a room without agreeing.",
      "reflection": "“I am large, I contain multitudes,” wrote Walt Whitman, after cheerfully admitting that he contradicted himself.\n— Leaves of Grass\n\nMultitudes means a whole crowd. In simple words, Whitman is saying that there isn’t just one of him in there. There’s a brave one and a scared one, one who wants to dance and one who wants to go home. They all live at the same address, and he seems rather proud of it.\n\nYou can be grateful and tired. You can love your life and want a different one by Tuesday. Nobody needs to win the argument. You’re big enough to hold both, and holding both is part of being a whole person.\n\nWhich two feelings are sitting side by side in you?"
    },
    {
      "thought": "Hope can be as small as leaving a light on.",
      "reflection": "Emily Dickinson gave us perhaps the best-loved lines about hope: “Hope is the thing with feathers / That perches in the soul, / And sings the tune without the words, / And never stops at all.”\n— Poems\n\nHope is a little bird that lives inside you. It has a tune but no lyrics, so it can’t explain why things will be all right. It just goes on singing, even in a gale. She wrote nearly eighteen hundred poems, and only a handful were printed while she was alive. She kept singing too.\n\nShe made it a small bird, not a trumpet. It weighs almost nothing. It asks for nothing. On days when you can’t feel it, it may only be singing very quietly.\n\nWhat helps you hear it?"
    },
    {
      "thought": "A thought can visit tonight without moving in.",
      "date": "Wed, 23 Dec",
      "period": 1
    },
    {
      "thought": "A familiar morning can still surprise you in a small way.",
      "date": "Wed, 23 Dec",
      "period": 0
    },
    {
      "thought": "Love often sounds like someone asking if you’ve eaten.",
      "date": "Tue, 22 Dec",
      "period": 1
    }
  ];

  const root = document.documentElement;
  const get = selector => document.querySelector(selector);
  const theme = get('#theme');
  const motion = get('#motion');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const today = get('section#today.edition');
  const history = get('#history');

  function label(button, title) {
    button.title = title;
    button.setAttribute('aria-label', title);
  }

  // Only display choices survive navigation in this tab.
  function save(key, value) {
    root.dataset[key] = value;
    try { sessionStorage.setItem('statify-' + key, value); } catch { /* Storage is optional. */ }
  }

  for (const key of ['motion', 'theme']) {
    try {
      const choice = sessionStorage.getItem('statify-' + key);
      if (choice) root.dataset[key] = choice;
    } catch { /* Follow system settings. */ }
  }

  function isDark() {
    return root.dataset.theme ? root.dataset.theme === 'dark' : dark.matches;
  }

  function displaySettings() {
    theme.hidden = false;
    motion.hidden = !today || reduced.matches;
    label(theme, isDark() ? 'Light mode' : 'Dark mode');
    label(motion, root.dataset.motion === 'off' ? 'Play motion' : 'Pause motion');
  }
  theme.onclick = () => {
    const next = isDark() ? 'light' : 'dark';
    if (today) turnSky(next);
    save('theme', next);
    displaySettings();
  };
  motion.onclick = () => {
    save('motion', root.dataset.motion === 'off' ? 'on' : 'off');
    displaySettings();
  };
  reduced.addEventListener('change', displaySettings);
  dark.addEventListener('change', displaySettings);
  displaySettings();
  if (!today) return;

  // Keep the Android art codes even though there are only two editions.
  const periods = [
    {name:'Morning', time:'6 am', orbit:1},
    {name:'Evening', time:'6 pm', orbit:3}
  ];
  const archive = samples.slice(periods.length);
  const buttons = [...document.querySelectorAll('.times [role=group] button')];
  const votes = [...document.querySelectorAll('.feedback [aria-pressed]:not(#bookmark)')];
  const responses = new Map();
  const pager = [...document.querySelectorAll('.pager button')];
  let current = 0;
  let past = 0;

  const writing = get('#writing');
  const words = writing.querySelector('textarea');
  const kept = new Map();
  const saved = new Set();
  const bookmark = get('#bookmark');
  bookmark.onclick = () => {
    if (saved.has(current)) saved.delete(current);
    else saved.add(current);
    updatePause();
    note.textContent = saved.has(current) ? 'Bookmarked for this preview.' : 'Bookmark removed.';
  };
  const note = get('#note');
  const initialNote = note.textContent;
  let air, releaseTimer;
  function updatePause() {
    bookmark.setAttribute('aria-pressed', saved.has(current));
    label(bookmark, saved.has(current) ? 'Remove saved thought' : 'Save thought');
    get('#write span').textContent = kept.has(current) ? 'Edit writing' : 'Write';
    note.textContent = initialNote;
  }
  function ready() {
    get('#keep').disabled = words.readOnly || !words.value.trim();
    get('#release').disabled = words.readOnly || !words.value.trim();
  }
  words.oninput = ready;
  get('#try-writing').hidden = false;
  get('#try-writing').onclick = get('#write').onclick = () => {
    clearEditor();
    words.value = kept.get(current) || '';
    get('#prompt').textContent = samples[current].thought;
    ready();
    writing.showModal();
    writing.scrollTop = 0;
  };
  function clearEditor() {
    clearTimeout(releaseTimer);
    air?.remove();
    air = undefined;
    get('#erase').disabled = get('#cancel').disabled = false;
    words.value = '';
    words.readOnly = false;
    get('#confirm').hidden = true;
    get('#choices').hidden = false;
  }
  writing.onclose = () => { if (!writing.open) clearEditor(); };
  get('#close-writing').onclick = () => writing.close();
  get('#keep').onclick = () => {
    kept.set(current, words.value);
    writing.close();
    updatePause();
    note.textContent = 'Kept until you leave or reload this page.';
  };
  function finishRelease() {
    clearEditor();
    writing.close();
    updatePause();
    note.textContent = 'Your words have been cleared.';
  }
  get('#release').onclick = () => {
    if (!kept.has(current)) return releaseWriting();
    get('#choices').hidden = true;
    get('#confirm').hidden = false;
    get('#cancel').focus();
  };
  get('#cancel').onclick = () => {
    get('#confirm').hidden = true;
    get('#choices').hidden = false;
    words.focus();
  };
  get('#erase').onclick = releaseWriting;
  function releaseWriting() {
    if (words.readOnly) return;
    kept.delete(current);
    updatePause();
    if (!canMove() || document.hidden || !words.animate || !Intl.Segmenter) return finishRelease();
    words.readOnly = true;
    get('#erase').disabled = get('#cancel').disabled = true;
    ready();
    try {
      air = document.createElement('div');
      const duration = window.statifyRelease(words, writing, air);
      if (duration) releaseTimer = setTimeout(finishRelease, duration);
      else finishRelease();
    }
    catch { finishRelease(); }
    finally { words.value = ''; }
  }
  function stopRelease() { if (air) finishRelease(); }
  reduced.addEventListener('change', stopRelease);
  motion.addEventListener('click', stopRelease);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRelease(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (!entries[entries.length - 1].isIntersecting) stopRelease();
    }).observe(words);
  }
  window.addEventListener('pagehide', () => {
    clearEditor();
    writing.close();
    kept.clear();
    saved.clear();
    responses.clear();
    updatePause();
    updateVotes();
  });

  function updateVotes() {
    const choice = responses.get(current);
    votes.forEach((button, n) => {
      button.setAttribute('aria-pressed', choice === n);
      button.setAttribute('aria-disabled', choice !== undefined);
    });
    get('.response').textContent = choice === undefined ? '' : 'Preview only';
  }

  votes.forEach((button, n) => {
    button.onclick = () => {
      if (responses.has(current)) return;
      responses.set(current, n);
      updateVotes();
    };
  });

  // Stagger the artwork and thought only on an intentional switch.
  // Reversal replaces the preceding gesture. Content is always present in the DOM.
  const step = 42;
  const settle = {duration:620, easing:'cubic-bezier(.23,1,.32,1)', fill:'backwards'};
  const motionGroup = new Set();
  const canMove = () => !reduced.matches && root.dataset.motion !== 'off';
  function stopTransitions() {
    for (const effect of motionGroup) effect.cancel();
    motionGroup.clear();
  }
  function reveal(section, direction, event) {
    stopTransitions();
    if (!canMove() || !event || !section.animate || document.hidden) return;
    const box = section.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= innerHeight) return;
    const nodes = section.querySelectorAll('canvas, .thought');
    nodes.forEach((node, n) => {
      const animation = node.animate([
        {opacity:.18, transform:'translateY(' + direction * (n ? 10 : 5) + 'px)'},
        {opacity:1, transform:'none'}
      ], {...settle, delay:n * step});
      motionGroup.add(animation);
      animation.onfinish = () => motionGroup.delete(animation);
    });
  }
  const observeSwitches = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) continue;
      for (const effect of motionGroup) {
        if (entry.target.contains(effect.effect.target)) {
          effect.cancel();
          motionGroup.delete(effect);
        }
      }
    }
  });
  observeSwitches.observe(today);
  observeSwitches.observe(history);
  reduced.addEventListener('change', stopTransitions);
  motion.addEventListener('click', stopTransitions);
  window.addEventListener('pagehide', stopTransitions);
  // Fade only decorative surfaces. Never duplicate the controls, canvas or writing.
  const surfaces = new Set();
  const observed = new Set();
  const inFrame = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) observed.add(target);
      else {
        observed.delete(target);
        endBlend(target);
      }
    }
  });
  for (const el of document.querySelectorAll('.atmosphere,.demo,#personal,#history,#sharing,.read-more')) {
    inFrame.observe(el);
  }
  function endBlend(el) {
    el.querySelector(':scope > .afterglow')?.remove();
    el.classList.remove('blending');
    surfaces.delete(el);
  }
  function finishSky() {
    for (const el of surfaces) endBlend(el);
  }
  function turnSky(next) {
    finishSky();
    if (isDark() === (next === 'dark')) return;
    if (canMove() && !document.hidden && Element.prototype.animate) {
      for (const el of observed) {
        const rect = el.getBoundingClientRect();
        if (rect.top >= innerHeight || rect.bottom <= 0) continue;
        const layer = document.createElement('div');
        layer.className = 'afterglow';
        layer.setAttribute('aria-hidden', 'true');
        if (el.matches('.atmosphere')) {
          layer.style.background = isDark()
            ? 'linear-gradient(#0a1430,#1c2f55 55%,#a04e3c)'
            : 'linear-gradient(#cfe4f2,#fbe3cf 55%,#ffc29b)';
        } else layer.style.background = getComputedStyle(el).backgroundColor;
        el.append(layer);
        el.classList.add('blending');
        surfaces.add(el);
        const fade = layer.animate([{opacity:1},{opacity:0}], {
          duration:2400, easing:'cubic-bezier(.3,0,.2,1)'
        });
        fade.onfinish = () => { if (layer.isConnected) endBlend(el); };
      }
    }
    root.dataset.theme = next;
    displaySettings();
  }
  reduced.addEventListener('change', finishSky);
  motion.addEventListener('click', finishSky);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { finishSky(); stopTransitions(); }
  });
  // Never set a hidden initial style. An interrupted entrance stays complete.
  const seen = new WeakSet();
  const incoming = new Map();
  function arriveOnce(node, inside) {
    if (!inside) {
      incoming.get(node)?.cancel();
      incoming.delete(node);
      return;
    }
    if (seen.has(node)) return;
    seen.add(node);
    if (!canMove() || document.hidden || !node.animate || node.closest(':target') || node.matches(':focus-within')) return;
    const rise = node.animate([
      {transform:'translateY(18px)', opacity:.62}, {transform:'translateY(0)', opacity:1}
    ], {duration:850, easing:'cubic-bezier(.16,1,.3,1)'});
    incoming.set(node, rise);
    rise.onfinish = () => incoming.delete(node);
  }
  function finishEntries() {
    for (const node of incoming.keys()) arriveOnce(node, false);
  }
  const arrivals = new IntersectionObserver(entries => {
    for (const entry of entries) arriveOnce(entry.target, entry.isIntersecting && entry.intersectionRatio >= .04);
  }, {threshold:[0,.04]});
  for (const node of document.querySelectorAll('.spread,.journal-copy,.read-more,.closing')) {
    arrivals.observe(node);
    node.addEventListener('focusin', () => arriveOnce(node, false));
  }
  reduced.addEventListener('change', finishEntries);
  motion.addEventListener('click', finishEntries);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finishEntries(); });
  // Links still open full-resolution images without scripting. No autoplay,
  // tracked interactions, focus changes on scroll or cloned interactive elements.
  const strip = get('.screen-strip');
  const shots = Array.from(strip.querySelectorAll('[data-shot]'));
  const arrows = get('#screens .shot-arrows');
  const [left, right] = arrows.querySelectorAll('button');
  const viewer = get('#viewer');
  const [previousShot, nextShot] = viewer.querySelectorAll('.shot-arrows button');
  let selected = 0;

  function boundaries() {
    const remaining = strip.scrollWidth - strip.clientWidth;
    arrows.hidden = remaining < 2;
    left.disabled = strip.scrollLeft <= 1;
    right.disabled = strip.scrollLeft >= remaining - 1;
  }
  function pageScreens(direction) {
    const interval = shots[1].getBoundingClientRect().left - shots[0].getBoundingClientRect().left;
    const count = Math.max(1, Math.round(strip.clientWidth / interval));
    strip.scrollBy({left:direction * count * interval, behavior:canMove() ? 'smooth' : 'instant'});
  }
  strip.addEventListener('scroll', boundaries, {passive:true});
  new ResizeObserver(boundaries).observe(strip);
  left.onclick = () => pageScreens(-1);
  right.onclick = () => pageScreens(1);
  boundaries();

  // Decode offscreen first. A later tap or a closed viewer supersedes the request.
  const frame = get('.shot-focus');
  function clearPrevious(event) {
    if (event.animationName === 'dissolve') event.target.remove();
  }
  frame.addEventListener('animationend', clearPrevious);
  frame.addEventListener('animationcancel', clearPrevious);
  let pendingShot;
  async function inspectShot(index) {
    selected = (index + shots.length) % shots.length;
    const source = shots[selected];
    const image = source.querySelector('img').cloneNode();
    image.loading = 'eager';
    pendingShot = image;
    if (viewer.open) {
      try { await image.decode(); }
      catch { /* Use the image's text alternative if the source is unavailable. */ }
      if (pendingShot !== image || !viewer.open) return;
    }
    const previous = frame.lastElementChild;
    if (viewer.open && previous && previous.src !== image.src && canMove()) {
      previous.setAttribute('aria-hidden','true');
      frame.replaceChildren(previous, image);
    } else frame.replaceChildren(image);
    get('#shot-name').textContent = source.querySelector('span').textContent;
    get('#shot-name + span').textContent = (selected + 1) + ' / ' + shots.length;
    if (!viewer.open) viewer.showModal();
  }
  viewer.onclose = () => {
    if (!viewer.open) {
      pendingShot = undefined;
      frame.replaceChildren();
    }
  };
  shots.forEach((a,i) => {
    a.setAttribute('aria-haspopup','dialog');
    a.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      inspectShot(i);
    };
  });
  previousShot.onclick = () => inspectShot(selected - 1);
  nextShot.onclick = () => inspectShot(selected + 1);
  viewer.querySelector('.dismiss').onclick = () => viewer.close();
  viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') previousShot.click();
    if (event.key === 'ArrowRight') nextShot.click();
  };
  get('#daily-sample').onclick = () => inspectShot(shots.findIndex(a =>
    a.dataset.shot === (current ? 'wisdom' : 'story')));

  const savedShot = get('.saved-screen a');
  const savedViews = document.querySelectorAll('[data-saved]');
  const calendar = shots.find(a => a.dataset.shot === 'calendar').querySelector('img').cloneNode();
  calendar.setAttribute('aria-hidden','true');
  savedShot.append(calendar);
  const screens = {timeline:savedShot.firstElementChild, calendar};
  let shown = screens.timeline;
  function selectSaved(next) {
    savedViews.forEach(option => option.setAttribute('aria-pressed', screens[option.dataset.saved] === next));
    savedShot.href = next.src;
    savedShot.setAttribute('aria-label', next.alt);
  }
  get('.saved-screen [role=group]').hidden = false;
  for (const button of savedViews) {
    button.onclick = async () => {
      const next = screens[button.dataset.saved];
      if (button.getAttribute('aria-pressed') === 'true') return;
      // Update the link at once. Leave the current pixels in place until the new image is ready.
      selectSaved(next);
      if (next === shown) return;
      next.loading = 'eager';
      try { if (next.decode) await next.decode(); }
      catch {
        if (savedShot.href === next.src) selectSaved(shown);
        return;
      }
      if (savedShot.href !== next.src) return;
      shown.setAttribute('aria-hidden','true');
      next.removeAttribute('aria-hidden');
      shown = next;
    };
  }
  savedShot.setAttribute('aria-haspopup','dialog');
  savedShot.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    inspectShot(shots.findIndex(a => a.href === savedShot.href));
  };

  // These sample reflections come from the reviewed public library. Show them
  // only for their original edition and keep the local demo out of visit counts.
  const reading = get('#reading');
  const stay = get('#stay');
  const quote = document.createElement('button');
  quote.setAttribute('aria-controls',reading.id);
  get('#today .thought').replaceChildren(quote);
  function expandReading(show) {
    reading.inert = !show;
    reading.hidden = !show;
    stay.textContent = show ? 'Close reflection' : 'Stay with this thought';
    for (const button of [stay,quote]) button.setAttribute('aria-expanded', String(show));
    if (show) {
      const paragraphs = samples[current].reflection.split('\n\n').map(line => {
        const paragraph = document.createElement('p');
        paragraph.textContent = line;
        return paragraph;
      });
      get('.passage-text').replaceChildren(...paragraphs);
    }
  }
  stay.onclick = quote.onclick = () => expandReading(reading.hidden);
  // The existing canvas scheduler owns visibility, pausing and reduced motion.
  get('#today [data-wings]').paintWings = (ctx, seconds) => {
    const {width,height} = ctx.canvas;
    ctx.clearRect(0,0,width,height);
    drawButterfly(ctx,width,height,current === 1,seconds);
  };

  const clock = document.querySelectorAll('.clock');
  const switcher = get('#switcher');
  switcher.hidden = false;
  function showEdition(index, event) {
    const previous = current;
    current = index;
    if (event) turnSky(index === 1 ? 'dark' : 'light');
    clock.forEach((link, n) => {
      if (index === n) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    today.dataset.time = index;
    window.statifyFlight?.setEvening(index === 1);
    switcher.querySelectorAll('button').forEach((button, n) =>
      button.setAttribute('aria-pressed', n === index));
    quote.parentElement.dataset.alternate = samples[1 - current].thought;
    quote.textContent = samples[current].thought;
    get('#daily-sample span').textContent = index ? 'One wise line' : 'One good thing';
    get('#daily-sample small').textContent = index ? 'Buddhist tradition' : 'Today’s story';
    expandReading(false);
    updatePause();
    const edition = periods[index];
    get('#today canvas').dataset.orbit = edition.orbit;
    get('#today .period').textContent = edition.name + ' edition · ' + edition.time + ' · Sample';
    get('.next').textContent = 'Next edition at ' + periods[(index + 1) % periods.length].time;
    buttons.forEach((button, n) => button.setAttribute('aria-pressed', n === index));
    updateVotes();
    if (event && index !== previous) {
      reveal(today, index - previous, event);
      updateSharing();
    }
  }

  function showHistory(index, event) {
    const direction = index - past;
    past = index;
    const item = archive[index];
    const edition = periods[item.period];
    get('#history .thought').textContent = item.thought;
    get('#history canvas').dataset.slot = edition.orbit;
    get('#history .period').textContent = item.date + ' · ' + edition.name + ' · Sample';
    get('.pager span').textContent = (index + 1) + ' / ' + archive.length;
    pager[0].disabled = index === 0;
    pager[1].disabled = index === archive.length - 1;
    if (direction) reveal(history, direction, event);
  }

  const hour = new Date().getHours();
  const first = hour >= 6 && hour < 18 ? 0 : 1;
  if (!root.dataset.theme) root.dataset.theme = first ? 'dark' : 'light';
  displaySettings();
  showEdition(first);
  showHistory(0);
  for (const control of document.querySelectorAll('.feedback,.times,.pager,.share,.edition-actions,#today .pause-options')) control.hidden = false;
  clock.forEach((link, index) => {
    link.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      showEdition(index, event);
    };
    link.onpointerenter = () => { if (canMove()) window.statifyFlight?.setEvening(index === 1); };
    link.onpointerleave = () => window.statifyFlight?.setEvening(current === 1);
  });
  for (const button of [...buttons, ...switcher.querySelectorAll('button')]) {
    const index = button.dataset.time === undefined ? buttons.indexOf(button) : Number(button.dataset.time);
    button.onclick = event => showEdition(index, event);
  }
  get('.next').onclick = event => showEdition((current + 1) % periods.length, event);
  pager[0].onclick = event => showHistory(past - 1, event);
  pager[1].onclick = event => showHistory(past + 1, event);

  const editor = get('#editor');
  const card = get('#editor canvas');
  const saveLink = get('.exports a');
  const share = get('#send');
  const formats = [...document.querySelectorAll('.sizes button')];
  let slot, thought, inverted, file, generation = 0;

  function resetDownload() {
    generation++;
    if (saveLink.href) URL.revokeObjectURL(saveLink.href);
    saveLink.removeAttribute('href');
    share.hidden = true;
    file = null;
  }

  // Android 25's Butterfly.java uses 24 strokes for a share. The Today preview
  // uses the 47-day screenshot fixture. Neither reads a visitor's activity.
  function drawButterfly(ctx, width, height, dark, seconds = 1, progress = 1, print = false) {
    const scale = print ? Math.min(width / 480, height / 300) :
      .74 * Math.min(width / 392, height / 262);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    if (print) ctx.translate(-4, 26);
    else ctx.translate(5 * Math.sin(seconds * .5), 33 - 7 * Math.sin(seconds * .95));
    drawWings(ctx, dark, print ? 4.55 : seconds, print ? 1 : progress, print ? 'print' : 'today');
    ctx.restore();
  }

  function drawWings(ctx, dark, seconds, progress, mode) {
    const {sin, cos, PI} = Math;
    const mark = mode === 'mark', print = mode === 'print';
    const ink = dark ? '#fdfaf4' : '#1c1a17';
    const accent = dark ? '#ffcf6b' : mark ? '#b47606' : '#d2930f';
    // Positive indices follow the upper wing, negative the lower. The footer
    // uses the sparse contours from Android's statify_wings drawable.
    const lines = mark ? [7,-4,-9,16] : [
      11,-7,6,-4,16,3,-10,14,-2,8,19,-9,2,12,-5,7,-12,18,4,-1,15,-8,10,20,-11,1,17,-3,9,-6,13,5,-13,21
    ];
    const count = print ? 24 : lines.length;
    const previousGold = mode === 'today' ? 47 - 1 - lines.length : 0;
    const currentLine = mode === 'today' ? previousGold : count - 1;
    ctx.lineJoin = ctx.lineCap = 'round';
    function stroke(color, width) {
      ctx.lineWidth = width * (print ? 1.34 : 1);
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.beginPath();
    }
    for (const side of [-1, 1]) {
      const f = seconds * 1.05 + side * .16;
      const beat = sin(f) + .28 * sin(2 * f - .55);
      const flex = sin(f - .95) * 8;
      function upper(k) {
        const u = k / 21, z = sin(u * PI), w = z * (9 + 6 * sin(f + 4 * u));
        const x = 226 - 95*u + 7*z + 9*beat, y = -124 + 41*u + 11*beat + w;
        ctx.moveTo(5 + 47*u, -5 - 41*u);
        ctx.bezierCurveTo(32 + 29*u, -129 + 58*u - w, 156 - 61*u, -141 + 56*u + w + 12*beat, x, y);
        ctx.bezierCurveTo(x - 25 + 4*u, y + 33 - 19*u, 222 - 82*u + flex, -53 - 11*u + 8*beat,
          143 - 41*u, -37 - 20*u + 7*beat);
        ctx.bezierCurveTo(83 - 10*u, -25 - 41*u + flex - w, 53 + 24*u, -44 - 7*u + w, 5 + 47*u, -5 - 41*u);
      }
      function lower(k) {
        const u = k / 13, w = sin(u * PI) * (9 + 5 * sin(f + 4*u));
        const x = 165 - 63*u + flex, y = 44 - 19*u + 6*beat;
        ctx.moveTo(8 + 50*u, 1 + 19*u);
        ctx.bezierCurveTo(48 + 22*u, -34 + 42*u - w, x + 43 - 22*u, -39 + 52*u + w, x, y);
        ctx.bezierCurveTo(x - 58 + 42*u, 130 - 82*u + 5*beat, 77 + w - 2*u, 23 + 4*u - w, 8 + 50*u, 1 + 19*u);
      }
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(.08 * side + .067 * beat);
      ctx.scale(.925 + .083 * cos(f + .25), 1);
      ctx.beginPath();
      upper(0);
      lower(0);
      stroke(ink, mark ? 7.4 : print ? 1.7 : 1.5);
      ctx.moveTo(1, -12);
      ctx.quadraticCurveTo(5, -54, 20 + 3*beat, -70 + .6*flex);
      stroke(ink, mark ? 6.3 : print ? 1.7 : 1.5);
      function contour(i) {
        const k = lines[i];
        if (k > 0) upper(k);
        else lower(-k);
      }
      for (let i = previousGold; i < count; ++i) {
        if (i === currentLine && (!previousGold || progress >= 1)) continue;
        contour(i);
      }
      stroke(ink, mark ? 5.1 : 1.25);
      if (previousGold) {
        for (let i = 0; i < previousGold; ++i) contour(i);
        stroke(accent, 1.25);
      }
      if (progress > 0) {
        contour(currentLine);
        if (progress < 1) ctx.setLineDash([560 * progress, 800]);
        stroke(accent, mark ? 8.5 : print ? 3.4 : 2.6);
      }
      ctx.restore();
    }
  }

  function wrapText(ctx, text, width) {
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width > width && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    return [...lines, line];
  }

  function imageAssets() {
    return Promise.all([document.fonts.load('700 92px Jakarta'), document.fonts.load('500 27px Jakarta')]);
  }

  // Keep the size, light, edition label and signature in sync with ThoughtShare.render.
  // The same surface is used for the format picker, modal preview and actual PNG.
  function drawPrint(target, thought, slot, inverted) {
    const ctx = target.getContext('2d');
    const ratio = target.width / 1080;
    const height = target.height / ratio;
    const ink = inverted ? '#fdfaf4' : '#1c1a17';
    const muted = inverted ? '#c5bfb3' : '#6a645a';
    const gold = inverted ? '#ffcf6b' : '#bc850e';
    ctx.save();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = inverted ? '#070707' : '#fffefb';
    ctx.fillRect(0, 0, 1080, height);
    const center = height * .291, wingHeight = Math.min(540, height * .30);
    const light = ctx.createRadialGradient(540, center, 0, 540, center, Math.min(850, height * .48));
    light.addColorStop(0, inverted ? '#e9a93a66' : '#f0ba5242');
    light.addColorStop(.58, inverted ? '#e9a93a1a' : '#f0ba5212');
    light.addColorStop(1, inverted ? '#e9a93a00' : '#f0ba5200');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 1080, height);
    ctx.save();
    ctx.translate(58, center - wingHeight / 2);
    drawButterfly(ctx, 964, wingHeight, inverted, 4.55, 1, true);
    ctx.restore();

    ctx.font = '500 27px Jakarta';
    ctx.letterSpacing = '4.05px';
    const edition = slot === 3 ? 'EVENING' : 'MORNING';
    const start = (1080 - ctx.measureText(edition).width - 68) / 2;
    ctx.fillStyle = gold;
    ctx.fillRect(start, height * .476 - 13, 46, 6);
    ctx.fillStyle = muted;
    ctx.fillText(edition, start + 68, height * .476);

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    let size = height === 1080 ? 78 : 92;
    let lines, lineHeight, ascent;
    for (; size > 12; size -= 3) {
      ctx.font = '700 ' + size + 'px Jakarta';
      ctx.letterSpacing = (-.035 * size) + 'px';
      lines = wrapText(ctx, thought, 880);
      const metrics = ctx.measureText('Mg');
      ascent = metrics.fontBoundingBoxAscent || size;
      lineHeight = (ascent + (metrics.fontBoundingBoxDescent || size * .25)) * 1.04;
      if (lines.length * lineHeight <= height * .269) break;
    }
    // Balance the last line without increasing the number of lines.
    let low = 0, high = 880;
    while (high - low > 1) {
      const width = (low + high) / 2;
      const trial = wrapText(ctx, thought, width);
      if (trial.length > lines.length) low = width;
      else { high = width; lines = trial; }
    }
    const top = height * .645 - lines.length * lineHeight / 2;
    lines.forEach((line, n) => ctx.fillText(line, 540, top + ascent + n * lineHeight));

    const y = height * .844;
    ctx.save();
    ctx.translate(133, y);
    ctx.scale(64 / 426, 64 / 426);
    ctx.translate(-9, 42);
    drawWings(ctx, inverted, 4.55, 1, 'mark');
    ctx.restore();
    ctx.font = '700 41px Jakarta';
    ctx.letterSpacing = '-1.968px';
    ctx.textAlign = 'left';
    ctx.fillText('Statify', 176, y + 14);
    ctx.font = '500 30px Jakarta';
    ctx.letterSpacing = '.3px';
    ctx.fillStyle = muted;
    ctx.textAlign = 'right';
    ctx.fillText('statify.today', 980, y + 10);
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(540, y, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }

  async function renderImage(animate = false) {
    resetDownload();
    const version = generation;
    const height = Number(formats.find(button => button.getAttribute('aria-pressed') === 'true').dataset.height);
    get('#editor p').textContent = 'Preparing image…';
    try {
      await imageAssets();
      if (version !== generation) return;
      // Resize only once the new artwork can be painted in the same frame.
      if (card.height !== height) card.height = height;
      drawPrint(card, thought, slot, inverted);
      if (animate && canMove() && !document.hidden && card.animate) {
        const effect = card.animate([{opacity:.55, transform:'translateY(4px)'}, {opacity:1, transform:'none'}],
          {duration:380, easing:settle.easing});
        motionGroup.add(effect);
        effect.onfinish = () => motionGroup.delete(effect);
      }
      const blob = await new Promise(resolve => card.toBlob(resolve, 'image/png'));
      if (version !== generation) return;
      saveLink.href = URL.createObjectURL(blob);
      file = new File([blob], 'Statify.png', {type:'image/png'});
      share.hidden = !(navigator.share && navigator.canShare?.({files:[file]}));
      get('#editor p').textContent = '1080 × ' + height + ' px · PNG';
    } catch {
      if (version === generation) get('#editor p').textContent = 'Couldn’t prepare the image. Please try again.';
    }
  }
  function setFormat(button, animate = true) {
    if (animate && button.getAttribute('aria-pressed') === 'true') return;
    stopTransitions();
    formats.forEach(item => item.setAttribute('aria-pressed', item === button));
    renderImage(animate);
  }
  function openShare(section, format, negative) {
    slot = periods[section === today ? current : archive[past].period].orbit;
    thought = section.querySelector('.thought').textContent;
    card.setAttribute('aria-label', thought + ' — Statify');
    inverted = negative;
    editor.showModal();
    setFormat(format, false);
  }
  for (const section of [today, history]) {
    section.querySelector('.share').onclick = () =>
      openShare(section, formats[0], section === today ? current === 1 : isDark());
  }

  const fan = get('#sharing .print-fan');
  const prints = [...fan.querySelectorAll('[data-format]')];
  const isNegative = button => button.dataset.format === '1920' ? current === 1 : current === 0;
  let fontsReady = false, printed;
  function updateSharing() {
    if (!fontsReady || printed === current) return;
    for (const button of prints) {
      const negative = isNegative(button);
      drawPrint(button.querySelector('canvas'), samples[current].thought, periods[current].orbit, negative);
    }
    printed = current;
  }
  function initializeSharing() {
    fan.hidden = false;
    for (const button of prints) {
      const format = formats.find(item => item.dataset.height === button.dataset.format);
      button.onclick = () => openShare(today, format, isNegative(button));
    }
    // Load the two fonts and paint only when the reader approaches the prints.
    const nearby = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      nearby.disconnect();
      imageAssets().then(() => {
        fontsReady = true;
        updateSharing();
      }).catch(() => {
        for (const button of prints) button.querySelector('canvas').hidden = true;
        fan.style.paddingTop = '0';
      });
    }, {rootMargin:'520px 0px'});
    nearby.observe(fan);
  }
  initializeSharing();
  // Close events are queued. A fast switch can already have opened another format.
  editor.onclose = () => { if (!editor.open) resetDownload(); };
  formats.forEach(button => { button.onclick = () => setFormat(button); });
  get('#invert').onclick = () => {
    inverted = !inverted;
    stopTransitions();
    renderImage(true);
  };
  share.onclick = async () => {
    try { await navigator.share({files:[file]}); }
    catch (error) {
      if (error.name !== 'AbortError') get('#editor p').textContent = 'Save the image to share it from your device.';
    }
  };
})();
