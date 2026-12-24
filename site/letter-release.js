(() => {
  'use strict';

  // Lay out one transient text node using the field's wrap width and scroll
  // offset. Measure before splitting so an emoji or a line never jumps.
  window.statifyRelease = function (words, writing, air) {
    const style = getComputedStyle(words);
    air.className = 'release-air';
    air.setAttribute('aria-hidden', 'true');
    air.inert = true;
    Object.assign(air.style, {
      width:words.clientWidth + 'px', height:words.clientHeight + 'px',
      top:words.offsetTop + 'px', left:words.offsetLeft + 'px',
      font:style.font, lineHeight:style.lineHeight, padding:style.padding, letterSpacing:style.letterSpacing, direction:style.direction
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
    if (!letters.length) return 0;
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
      // A loose wave keeps adjacent clusters together at first, then opens out.
      const turn = Math.random() * 48 - 24;
      const delay = Math.min(1100, x / frame.width * 470 + y / frame.height * 300 + Math.random() * 330);
      glyph.animate([
        {opacity:1, transform:'none'},
        {opacity:0, transform:`translate(${dx}px,${dy}px) rotate(${turn}deg)`}
      ], {duration:2600, delay, easing:'cubic-bezier(.3,0,.6,1)', fill:'forwards'});
      longest = Math.max(longest, delay + 2600);
    }
    return longest;
  };
})();
