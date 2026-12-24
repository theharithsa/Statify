// Fictional samples from the Android preview's Edition.java.
(() => {
  'use strict';

  const samples = [
    {
      "topic": "Nature",
      "headline": "A rooftop garden opens its gates for a night bloom",
      "thought": "Some things unfold while the city sleeps.",
      "lead": "A few neighbours gathered on a terrace in Basavanagudi to watch a night-flowering cactus open. The first bud had been closed when the gardeners finished their evening rounds.",
      "body": "They put a phone on a tripod beside the pot and took a picture every few minutes. By morning the group had a short film of the whole bloom."
    },
    {
      "topic": "Nature",
      "headline": "A new walking trail winds beneath Cubbon Park’s rain trees",
      "thought": "Take the long way if it gives you room to think.",
      "lead": "A short walking loop through Cubbon Park follows a line of old rain trees. The path bends around their exposed roots and passes two benches in the shade.",
      "body": "Volunteers tested the route on early walks with neighbours. They moved the last turn to a quieter stretch where walkers could hear the birds above the morning traffic."
    },
    {
      "topic": "Sports",
      "headline": "A public court makes room for mixed doubles at lunch",
      "thought": "Ask someone to play on your side.",
      "lead": "Badminton players in Koramangala have opened a lunchtime doubles session to anyone who arrives without a partner. Players write their first names on a board and pair up in order.",
      "body": "Short games keep the queue moving. A nearby sports shop has lent a few rackets for people dropping in from work."
    },
    {
      "topic": "Nature",
      "headline": "Rain brings a chorus of frogs back to the lake",
      "thought": "Let the rain have the last word today.",
      "lead": "After an evening shower, walkers heard a low chorus near the shallow end of a neighbourhood lake. The sound came from several patches of reeds just beyond the path.",
      "body": "A group of students recorded short clips from the bank. They are building an audio diary of the lake through the seasons, with a minute of quiet before every recording."
    },
    {
      "topic": "Philanthropy",
      "headline": "An equipment library lends school sports kits for a season",
      "thought": "What you’ve outgrown could be someone’s first pair.",
      "lead": "A group of parents in Bengaluru has turned a spare room into a lending library for sports equipment. Students can borrow a kit for a full school season.",
      "body": "Volunteers sort the donations by size and repair straps and handles before each loan. The first rack to empty held small cricket pads."
    },
    {
      "topic": "Nature",
      "headline": "Volunteers plant shade trees along a lakeside path",
      "thought": "Someone planted the shade you stand in.",
      "lead": "A group of neighbours has planted saplings beside a stretch of lake path where walkers usually turn back in the midday heat. The group chose the spots by tracing the reach of existing shade.",
      "body": "Each row has a pair of volunteers to look after it. The group plans to repeat its shade map every summer as the canopies grow."
    },
    {
      "topic": "Sports",
      "headline": "Runners add a walking group to a popular lake loop",
      "thought": "There’s a pace that lets you keep going.",
      "lead": "A running club in south Bengaluru has added a walking group to its lake circuit. The new group starts a little earlier, so everyone finishes at the same tea stall.",
      "body": "Two volunteers take turns at the back of the pack. They chose the meeting point after members said the conversation after a run was what brought them back."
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

  const periods = ['Midnight', 'Morning', 'Noon', 'Evening'];
  const times = ['midnight', '6 am', 'noon', '6 pm'];
  const icons = ['night', 'mist', 'sun', 'rain'];
  const conditions = ['19° Clear', '21° Mist', '28° Sunny', '23° Light rain'];
  const buttons = [...document.querySelectorAll('.times [role=group] button')];
  const votes = [...document.querySelectorAll('.feedback [aria-pressed]')];
  const responses = new Map();
  const pager = [...document.querySelectorAll('.pager button')];
  let current = 0;
  let past = 0;

  function updateStory(section, item) {
    section.querySelector('.thought').textContent = item.thought;
    section.querySelector('.topic').textContent = 'Around you · ' + item.topic + ' · Sample';
    section.querySelector('summary span').textContent = item.headline;
    const paragraphs = section.querySelectorAll('details p');
    paragraphs[0].textContent = item.lead;
    paragraphs[1].textContent = item.body;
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

  function showEdition(index) {
    current = index;
    updateStory(today, samples[current]);
    get('#today canvas').dataset.orbit = index;
    get('.weather use').setAttribute('href', '#' + icons[index]);
    get('.weather span').textContent = conditions[index];
    get('#today .period').textContent = periods[index] + ' edition';
    get('.next').textContent = 'Next edition at ' + times[(index + 1) % 4];
    buttons.forEach((button, n) => button.setAttribute('aria-pressed', n === index));
    updateVotes();
  }

  function showHistory(index) {
    past = index;
    const slot = 3 - index;
    updateStory(history, samples[4 + index]);
    get('#history canvas').dataset.slot = slot;
    get('.past-weather span').textContent = conditions[slot];
    get('#history .period').textContent = 'Wed, 23 Dec · ' + periods[slot] + ' · Sample';
    get('.pager span').textContent = (index + 1) + ' / 3';
    pager[0].disabled = index === 0;
    pager[1].disabled = index === 2;
  }

  for (const control of document.querySelectorAll('.feedback,.times,.pager,.share')) control.hidden = false;
  buttons.forEach((button, n) => { button.onclick = () => showEdition(n); });
  get('.next').onclick = () => showEdition((current + 1) % 4);
  pager[0].onclick = () => showHistory(past - 1);
  pager[1].onclick = () => showHistory(past + 1);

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
      slot = section === today ? current : 3 - past;
      thought = section.querySelector('.thought').textContent;
      card.setAttribute('aria-label', thought + ' — Statify');
      inverted = isDark();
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
