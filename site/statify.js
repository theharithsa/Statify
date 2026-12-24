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
      "thought": "The first thing on your mind needn’t set the pace for the day."
    },
    {
      "thought": "A thought can visit tonight without moving in."
    },
    {
      "thought": "Two feelings can share a room without agreeing.",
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
  const joined = new Set();
  const join = get('#join');
  const note = get('#note');
  const initialNote = note.textContent;
  let air, releaseTimer;
  function updatePause() {
    bookmark.setAttribute('aria-pressed', saved.has(current));
    label(bookmark, saved.has(current) ? 'Remove saved thought' : 'Save thought');
    get('#write span').textContent = kept.has(current) ? 'Edit writing' : 'Write privately';
    join.setAttribute('aria-pressed', joined.has(current));
    join.textContent = joined.has(current) ? 'I’m here  ✓' : 'I’m here';
    note.textContent = initialNote;
  }
  join.onclick = () => {
    joined.add(current);
    updatePause();
  };
  function ready() {
    get('#keep').disabled = words.readOnly || !words.value.trim();
    get('#release').disabled = words.readOnly || !words.value.trim();
  }
  words.oninput = ready;
  get('#write').onclick = () => {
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
  // Lay out one transient text node using the field's wrap width and scroll
  // offset. Measure before splitting so an emoji or a line never jumps.
  function liftLetters() {
    const style = getComputedStyle(words);
    air = document.createElement('div');
    air.className = 'release-air';
    air.setAttribute('aria-hidden', 'true');
    air.inert = true;
    Object.assign(air.style, {
      width:words.clientWidth + 'px', height:words.clientHeight + 'px',
      top:words.offsetTop + 'px', left:words.offsetLeft + 'px',
      padding:style.padding, letterSpacing:style.letterSpacing, direction:style.direction
    });
    const text = document.createTextNode(words.value);
    air.append(text);
    writing.append(air);
    const frame = air.getBoundingClientRect();
    const scroll = words.scrollTop;
    const range = document.createRange();
    function bounds(start, end) {
      range.setStart(text, start);
      range.setEnd(text, end);
      return range.getBoundingClientRect();
    }
    // Jump over scrolled paragraphs. Never animate thousands of hidden nodes.
    let from = 0, to = text.length;
    while (from < to && scroll > 0) {
      const mid = (from + to) >>> 1;
      if (bounds(mid, mid + 1).bottom <= frame.top + scroll) from = mid + 1;
      else to = mid;
    }
    const parts = new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(text.data);
    const letters = [];
    for (let i = from; i < text.length && letters.length < 220;) {
      const {segment, index} = parts.containing(i);
      i = index + segment.length;
      if (!segment.trim()) continue;
      const rect = bounds(index, i);
      const y = rect.top - frame.top - scroll;
      if (y >= frame.height) break;
      if (y + rect.height > 0) letters.push({segment, x:rect.left - frame.left, y, height:rect.height});
    }
    air.replaceChildren();
    if (!letters.length) return finishRelease();
    // Extend the stage above the field, fading the edges under the prompt.
    air.style.top = words.offsetTop - 60 + 'px';
    air.style.height = words.clientHeight + 60 + 'px';
    let longest = 0;
    for (const {segment, x, y, height} of letters) {
      const glyph = document.createElement('span');
      glyph.textContent = segment;
      glyph.style.left = x + 'px';
      glyph.style.top = y + 60 + 'px';
      glyph.style.lineHeight = height + 'px';
      air.append(glyph);
      const dx = Math.random() * 110 - 25, dy = -70 - Math.random() * 130;
      const turn = Math.random() * 70 - 35, delay = Math.random() * 1100;
      glyph.animate([
        {opacity:1, transform:'none'},
        {opacity:0, transform:`translate(${dx}px,${dy}px) rotate(${turn}deg)`}
      ], {duration:2600, delay, easing:'cubic-bezier(.3,0,.6,1)', fill:'forwards'});
      longest = Math.max(longest, delay + 2600);
    }
    releaseTimer = setTimeout(finishRelease, longest);
  }

  function releaseWriting() {
    if (words.readOnly) return;
    kept.delete(current);
    updatePause();
    if (!canMove() || document.hidden || !words.animate || !Intl.Segmenter) return finishRelease();
    words.readOnly = true;
    get('#erase').disabled = get('#cancel').disabled = true;
    ready();
    try { liftLetters(); }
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
    joined.clear();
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
    if (!canMove() || !event?.detail || !section.animate || document.hidden) return;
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
  for (const el of document.querySelectorAll('.atmosphere,.demo,#history,.read-more,.home .footer')) {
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
    if (!canMove() || document.hidden || !node.animate || location.hash || node.matches(':focus-within')) return;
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
  for (const node of document.querySelectorAll('.spread,.read-more')) {
    arrivals.observe(node);
    node.addEventListener('focusin', () => arriveOnce(node, false));
  }
  reduced.addEventListener('change', finishEntries);
  motion.addEventListener('click', finishEntries);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finishEntries(); });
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
    get('#today .thought').textContent = samples[current].thought;
    updatePause();
    const edition = periods[index];
    get('#today canvas').dataset.orbit = edition.orbit;
    get('#today .period').textContent = edition.name + ' edition · ' + edition.time + ' · Sample';
    get('.next').textContent = 'Next edition at ' + periods[(index + 1) % periods.length].time;
    buttons.forEach((button, n) => button.setAttribute('aria-pressed', n === index));
    updateVotes();
    if (index !== previous) reveal(today, index - previous, event);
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
  for (const control of document.querySelectorAll('.feedback,.times,.pager,.share,#today .pause-options')) control.hidden = false;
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

  function wrapText(ctx, text) {
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width > 880 && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    return [...lines, line];
  }

  async function renderImage() {
    resetDownload();
    const version = generation;
    const height = card.height;
    const ink = inverted ? '#fff' : '#000';
    const logo = new Image();
    logo.src = inverted ? 'media/Statify-white.svg' : 'media/Statify-black.svg';
    get('#editor p').textContent = 'Preparing image…';
    try {
      await Promise.all([document.fonts.load('700 84px Jakarta'), logo.decode()]);
      if (version !== generation) return;
      const ctx = card.getContext('2d');
      ctx.fillStyle = inverted ? '#000' : '#fff';
      ctx.fillRect(0, 0, 1080, height);
      const image = document.createElement('canvas');
      image.height = Math.round(height * .262);
      image.width = Math.round(image.height * 1.35);
      window.drawStatifyOrbit(image, slot, ink);
      ctx.drawImage(image, 540 - image.width / 2, height * .294 - image.height / 2);
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let size = height === 1080 ? 75 : 84;
      let lines;
      do {
        ctx.font = '700 ' + size + 'px Jakarta';
        ctx.letterSpacing = (-.04 * size) + 'px';
        lines = wrapText(ctx, thought);
        if (lines.length * size * 1.26 <= height * .33) break;
        size -= 3;
      } while (size > 15);
      lines.forEach((line, n) => ctx.fillText(line, 540, height * .61 + (n - (lines.length - 1) / 2) * size * 1.26));
      ctx.font = '700 48px Jakarta';
      ctx.letterSpacing = '-1.92px';
      const start = (1080 - ctx.measureText('Statify').width - 62) / 2;
      ctx.drawImage(logo, start, height * .851 - 24, 48, 48);
      ctx.textAlign = 'left';
      ctx.fillText('Statify', start + 62, height * .851);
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
  function setFormat(button) {
    formats.forEach(item => item.setAttribute('aria-pressed', item === button));
    card.height = Number(button.dataset.height);
    renderImage();
  }
  for (const section of [today, history]) {
    section.querySelector('.share').onclick = () => {
      slot = periods[section === today ? current : archive[past].period].orbit;
      thought = section.querySelector('.thought').textContent;
      card.setAttribute('aria-label', thought + ' — Statify');
      inverted = section === today ? current === 1 : isDark();
      editor.showModal();
      setFormat(formats[0]);
    };
  }
  editor.onclose = resetDownload;
  formats.forEach(button => { button.onclick = () => setFormat(button); });
  get('#invert').onclick = () => {
    inverted = !inverted;
    renderImage();
  };
  share.onclick = async () => {
    try { await navigator.share({files:[file]}); }
    catch (error) {
      if (error.name !== 'AbortError') get('#editor p').textContent = 'Save the image to share it from your device.';
    }
  };
})();
