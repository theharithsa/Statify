// Run against a locally served public build. See docs/testing.md.
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const url = new URL(process.argv[2] || 'http://127.0.0.1:5002/');
assert.equal(url.hostname, '127.0.0.1');
const saved = '.saved-screen [role=group]';
const calendar = '[data-saved=calendar]';
const timeline = '[data-saved=timeline]';

async function checkPhoneFrames(page) {
  const sizes = await page.locator('.screen-strip img, .saved-screen img, .shot-focus img')
    .evaluateAll(images => Promise.all(images.map(async img => {
      img.loading = 'eager';
      await img.decode();
      const style = getComputedStyle(img);
      const width = parseFloat(style.width);
      const height = parseFloat(style.height);
      return {
        name:img.src.split('/').pop(), fit:style.objectFit, position:style.objectPosition,
        top:img.naturalHeight - img.naturalWidth * height / width
      };
    })));
  assert.equal(sizes.length, 12); // Nine gallery images, two Saved views and one enlarged image.
  for (const shot of sizes) {
    assert.equal(shot.fit, 'cover', shot.name);
    assert.equal(shot.position, '50% 100%', shot.name);
    // Hide the status strip without cutting into the first row of app controls.
    assert(Math.abs(shot.top - 60) < 2, JSON.stringify(shot));
  }
}

async function check(page, width) {
  await page.setViewportSize({width, height:850});
  await page.goto(url.href);
  await page.evaluate(() => document.fonts.ready);
  for (const group of ['#switcher', saved]) {
    const control = page.locator(group);
    await control.scrollIntoViewIfNeeded();
    if (group === saved) {
      await page.locator('.saved-screen img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    }
    const result = await control.evaluate(async el => {
      const pos = () => new DOMMatrix(getComputedStyle(el, '::before').transform).m41;
      const start = pos();
      const height = el.closest('.spread').offsetHeight;
      el.querySelector('button[aria-pressed=false]').click();
      const end = () => el.closest('.spread').offsetHeight;
      const motion = el.getAnimations({subtree:true}).find(a => a.transitionProperty === 'transform');
      if (!motion) throw Error('Missing selection transition on ' + el.getAttribute('aria-label'));
      // Seek real CSS transitions. Frame rates vary across devices.
      motion.pause();
      motion.currentTime = 65;
      const middle = pos();
      const timing = motion.effect.getTiming();
      motion.finish();
      return {distance:Math.abs(pos() - start), partial:Math.abs(middle - start),
        duration:timing.duration, heightChange:end() - height};
    });
    assert.equal(result.duration, 380, group);
    assert(result.partial > 0 && result.partial < result.distance, group);
    assert.equal(result.heightChange, 0, group);
  }

  const active = page.locator('.saved-screen img:not([aria-hidden=true])');
  await page.waitForFunction(() => document.querySelector('.saved-screen img:not([aria-hidden=true])').src.includes('calendar'));
  // Reverse while the new image is still fading. The accessible name, link and viewer must agree.
  await page.locator(timeline).press('Enter');
  await page.locator(calendar).press('Space');
  await page.locator(timeline).press('Enter');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(() => document.querySelector('.saved-screen img:not([aria-hidden=true])').src.includes('timeline'));
  assert.match(await active.getAttribute('src'), /timeline/);
  assert.match(await page.locator('.saved-screen a').getAttribute('aria-label'), /timeline/i);
  assert.equal(await page.locator(saved).evaluate(el => getComputedStyle(el, '::before').transitionDuration), '0s');
  assert.equal(await page.locator('.saved-screen img[aria-hidden=true]').isVisible(), false);
  const link = page.locator('.saved-screen a');
  assert.match(await link.getAttribute('href'), /timeline/);
  await link.press('Enter');
  assert.equal(await page.locator('#shot-name').innerText(), 'Timeline');
  await checkPhoneFrames(page);
  await page.keyboard.press('Escape');
  assert(await link.evaluate(el => el === document.activeElement));
}

async function slowCalendar(page) {
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/*calendar.webp', async route => {
    await held;
    await route.continue();
  });
  await page.goto(url.href, {waitUntil:'domcontentloaded'});
  await page.locator(saved).scrollIntoViewIfNeeded();
  const original = page.locator('.saved-screen img').first();
  await original.evaluate(img => img.decode());
  await page.locator(calendar).click();
  assert(await original.isVisible());
  await page.locator(timeline).click();
  release();
  await page.locator('.saved-screen img').last().evaluate(img => img.decode());
  assert(await original.isVisible());
  assert.equal(await original.getAttribute('aria-hidden'), null);
  assert.match(await page.locator('.saved-screen a').getAttribute('href'), /timeline/);
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    for (const width of [320, 390, 1320, 1366]) {
      const page = await browser.newPage({reducedMotion:'no-preference'});
      await check(page, width);
      await page.close();
    }
    await slowCalendar(await browser.newPage());
    console.log('Edition and Saved transitions, keyboard, reduced motion and delayed images passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
