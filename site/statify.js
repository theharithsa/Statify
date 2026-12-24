// Fictional samples. The first two are today's editions. Earlier entries carry their own date.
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
      "topic": "Nature",
      "headline": "A new walking trail winds beneath Cubbon Park’s rain trees",
      "thought": "Take the long way if it gives you room to think.",
      "lead": "A short walking loop through Cubbon Park follows a line of old rain trees. The path bends around their exposed roots and passes two benches in the shade."
    },
    {
      "topic": "Nature",
      "headline": "Rain brings a chorus of frogs back to the lake",
      "thought": "Let the rain have the last word today.",
      "lead": "After an evening shower, walkers heard a low chorus near the shallow end of a neighbourhood lake. The sound came from several patches of reeds just beyond the path."
    },
    {
      "topic": "Philanthropy",
      "headline": "An equipment library lends school sports kits for a season",
      "thought": "What you’ve outgrown could be someone’s first pair.",
      "lead": "A group of parents in Bengaluru has turned a spare room into a lending library for sports equipment. Students can borrow a kit for a full school season.",
      "date": "Wed, 23 Dec",
      "period": 1
    },
    {
      "topic": "Sports",
      "headline": "Runners add a walking group to a popular lake loop",
      "thought": "There’s a pace that lets you keep going.",
      "lead": "A running club in south Bengaluru has added a walking group to its lake circuit. The new group starts a little earlier, so everyone finishes at the same tea stall.",
      "date": "Wed, 23 Dec",
      "period": 0
    },
    {
      "thought": "Even a familiar street has something left to show you.",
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
    save('theme', isDark() ? 'light' : 'dark');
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
    {name:'Morning', time:'6 am', orbit:1, icon:'mist', weather:'21° Mist'},
    {name:'Evening', time:'6 pm', orbit:3, icon:'rain', weather:'23° Light rain'}
  ];
  const archive = samples.slice(periods.length);
  const buttons = [...document.querySelectorAll('.times [role=group] button')];
  const votes = [...document.querySelectorAll('.feedback [aria-pressed]')];
  const responses = new Map();
  const pager = [...document.querySelectorAll('.pager button')];
  let current = 0;
  let past = 0;

  function updateStory(section, item) {
    section.querySelector('.thought').textContent = item.thought;
    const story = section.querySelector('.story');
    story.hidden = !item.headline;
    section.querySelector('details').open = false;
    if (story.hidden) return;
    section.querySelector('.topic').textContent = 'Around you · ' + item.topic + ' · Sample';
    section.querySelector('summary span').textContent = item.headline;
    section.querySelector('details p').textContent = item.lead;
  }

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

  // Stagger the artwork, line and optional article only on an intentional switch.
  // Reversal replaces the preceding gesture. Content is always present in the DOM.
  const step = 42;
  const settle = {duration:340, easing:'cubic-bezier(.23,1,.32,1)', fill:'backwards'};
  const motionGroup = new Set();
  const canMove = () => !reduced.matches && root.dataset.motion !== 'off';
  function stopTransitions() {
    for (const effect of motionGroup) effect.cancel();
    motionGroup.clear();
  }
  function reveal(section, direction, event) {
    stopTransitions();
    if (!canMove() || !event?.detail || !section.animate) return;
    const nodes = section.querySelectorAll('canvas, .thought, .story:not([hidden])');
    nodes.forEach((node, n) => {
      const animation = node.animate([
        {opacity:.18, transform:'translateY(' + direction * (n ? 10 : 5) + 'px)'},
        {opacity:1, transform:'none'}
      ], {...settle, delay:n * step});
      motionGroup.add(animation);
      animation.onfinish = () => motionGroup.delete(animation);
    });
  }
  reduced.addEventListener('change', stopTransitions);
  motion.addEventListener('click', stopTransitions);
  window.addEventListener('pagehide', stopTransitions);
  const clock = document.querySelectorAll('.clock');
  const switcher = get('#switcher');
  switcher.hidden = false;
  function showEdition(index, event) {
    const previous = current;
    current = index;
    today.dataset.time = index;
    window.statifyFlight?.setEvening(index === 1);
    switcher.querySelectorAll('button').forEach((button, n) =>
      button.setAttribute('aria-pressed', n === index));
    updateStory(today, samples[current]);
    const edition = periods[index];
    get('#today canvas').dataset.orbit = edition.orbit;
    get('.weather use').setAttribute('href', '#' + edition.icon);
    get('.weather span').textContent = edition.weather;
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
    updateStory(history, item);
    get('#history canvas').dataset.slot = edition.orbit;
    get('.past-weather span').textContent = edition.weather;
    get('#history .period').textContent = item.date + ' · ' + edition.name + ' · Sample';
    get('.pager span').textContent = (index + 1) + ' / ' + archive.length;
    pager[0].disabled = index === 0;
    pager[1].disabled = index === archive.length - 1;
    if (direction) reveal(history, direction, event);
  }

  showEdition(0);
  showHistory(0);
  for (const control of document.querySelectorAll('.feedback,.times,.pager,.share')) control.hidden = false;
  clock.forEach((link, index) => {
    link.onclick = () => showEdition(index);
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

  const reader = get('#reader');
  for (const section of [today, history]) {
    const summary = section.querySelector('summary');
    if (!reader.showModal) continue;
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.onclick = event => {
      event.preventDefault();
      get('#headline').textContent = summary.textContent;
      get('#reader .topic').textContent = section.querySelector('.topic').textContent + ' · Fictional story';
      get('#reader div').replaceChildren(...[...section.querySelectorAll('details p')].map(p => p.cloneNode(true)));
      reader.showModal();
      reader.scrollTop = 0;
    };
  }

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
