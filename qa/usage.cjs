// Run with playwright-core and Chromium. Production addresses are fulfilled
// locally from a Hosting emulator. Third-party requests are always stubbed.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const root = 'https://statify.today';
const www = 'https://www.statify.today';
const alias = 'https://statify-meet.web.app';
const origin = process.env.HOSTING_EMULATOR || 'http://127.0.0.1:5002';
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('Use a local Hosting emulator');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const context = await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'});
    const calls = [], errors = [];
    let receiverDelay;
    function pauseReceiver() {
      let release;
      receiverDelay = new Promise(resolve => { release = resolve; });
      return () => { receiverDelay = undefined; release(); };
    }
    const marker = 'private-canary-410';
    await context.route('**/*', async route => {
      const req = route.request(), url = new URL(req.url());
      if ([root,alias,www].includes(url.origin) && !url.pathname.startsWith('/api/')) {
        if (url.origin === alias) {
          assert.equal(req.headers().referer,undefined);
          assert(!url.href.includes(marker));
          calls.push(url.pathname);
        }
        const response = await route.fetch({url:origin + url.pathname,maxRedirects:0});
        if (url.origin === alias && url.pathname === '/measure.js' && receiverDelay) await receiverDelay;
        return route.fulfill({response});
      }
      if (url.hostname === 'js-cdn.dynatrace.com') {
        assert.equal(req.headers().referer,undefined);
        assert(!url.href.includes(marker));
        calls.push(url.hostname);
        return route.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},
          body:'window.actions=[]; window.dtrum={enterAction:n=>actions.push(n),leaveAction:()=>{}};'});
      }
      errors.push(url.hostname);
      await route.abort();
    });
    const p = await context.newPage();
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.text().includes('Content Security Policy')) errors.push(m.text()); });
    p.setDefaultTimeout(7000);
    const frame = page => page.frames().find(f => f.url().startsWith(alias + '/'));
    const waitForAction = async page => {
      // Element attachment can precede iframe navigation to the isolated origin.
      await page.frameLocator('iframe').locator('head script[src*=js-cdn]').waitFor({state:'attached'});
      await frame(page).waitForFunction(() => window.actions?.length, null, {polling:50});
    };
    const fillStorage = () => {
      let low = 0, high = 16 * 1024 * 1024;
      while (high - low > 1) {
        const size = Math.floor((high + low) / 2);
        try { localStorage.setItem('qa-fill','x'.repeat(size)); low = size; }
        catch (e) { if (e.name !== 'QuotaExceededError') throw e; high = size; }
      }
      return low;
    };
    await p.goto(root + '/?source=' + marker + '#private');
    const toggle = p.getByRole('switch', {name:'Usage analytics'});
    const choiceKey = 'statify.usage.opt-in.v1';
    await waitForAction(p);
    assert.equal(await toggle.getAttribute('aria-checked'),'true');
    assert.deepEqual(await frame(p).evaluate(() => actions), ['statify.home.page_view']);
    assert.deepEqual(await p.evaluate(k => [localStorage.getItem(k),
      localStorage.getItem(k + '.configured')], choiceKey), [null, 'auto']);
    // No synthetic activation can change a preference in either direction.
    await p.evaluate(() => document.getElementById('usage').click());
    assert.equal(await toggle.getAttribute('aria-checked'),'true');
    await toggle.click();
    assert(!frame(p));
    assert.equal(await p.evaluate(k => localStorage.getItem(k),choiceKey), 'off');
    // A fresh Studio visit also defaults on. At quota there is no space to
    // add an off key. The compact marker must keep measurement off on reload.
    await p.evaluate(() => localStorage.clear());
    await p.goto(root + '/motion-studio');
    await waitForAction(p);
    assert.deepEqual(await frame(p).evaluate(() => actions), ['statify.studio.page_view']);
    assert((await p.evaluate(fillStorage)) > 0);
    await toggle.click();
    await p.reload();
    assert(!frame(p));
    assert.equal(await toggle.getAttribute('aria-checked'),'false');
    await p.evaluate(() => localStorage.removeItem('qa-fill'));
    await p.goto(root + '/');
    assert(!frame(p));
    calls.length = 0;
    await p.evaluate(() => {
      localStorage.setItem('statify.usage','on');
      document.getElementById('usage').click();
    });
    await p.reload();
    assert.equal(await toggle.getAttribute('aria-checked'),'false');
    assert.equal(calls.length,0);
    // Older choices including a storage-full withdrawal survive the new default.
    for (const [key,val] of [['statify.usage','off'],[choiceKey + '.configured','1'],[choiceKey,'off']]) {
      await p.evaluate(([key,val]) => {
        localStorage.clear();
        localStorage.setItem(key,val);
      },[key,val]);
      await p.reload();
      assert(!frame(p));
      assert.equal(await toggle.getAttribute('aria-checked'),'false');
    }
    // Exercise real keyboard and pointer activations without contacting Google.
    await p.evaluate(() => {
      document.addEventListener('click', e => {
        if (e.target.closest('.play-badge,#beta-group,#beta-enrol,.beta-feedback a')) e.preventDefault();
      });
    });
    await p.click('#beta-group');
    assert.equal(calls.length,0);
    assert(!frame(p));
    await toggle.click();
    await p.waitForSelector('iframe',{state:'attached'});
    await waitForAction(p);
    const child = frame(p);
    assert.equal(await child.evaluate(() => {try {return !!parent.document;} catch {return false;}}),false);
    await p.locator('#theme').click();
    await p.locator('#try-writing').click();
    await p.fill('textarea',marker);
    await p.click('#keep');
    await p.evaluate(() => document.querySelector('iframe').contentWindow.postMessage(
      {page:'home',action:'private-canary-410'},'https://statify-meet.web.app'));
    await child.waitForFunction(() => window.actions.length >= 2, null, {polling:50});
    assert.deepEqual(await child.evaluate(() => actions), ['statify.home.page_view','statify.home.theme_changed']);
    await p.click('.beta-pair .enter');
    await p.locator('#beta-group').press('Enter');
    await p.click('#beta-enrol');
    await p.click('.beta-feedback summary');
    await p.click('.beta-feedback a');
    await p.evaluate(() => document.querySelector('.play-badge').click());
    await p.click('.beta-steps .play-badge img');
    await child.waitForFunction(() => window.actions.length >= 6, null, {polling:50});
    assert.deepEqual(await child.evaluate(() => actions), ['statify.home.page_view','statify.home.theme_changed',
      'statify.home.test_steps','statify.home.group_link','statify.home.opt_in_link','statify.home.store_link']);
    assert.equal(await child.evaluate(() => typeof window.dataLayer), 'undefined');
    for (const path of ['/docs/privacy.html','/docs/product.html#talk','/docs/learning.html','/not-a-page']) {
      const doc = await context.newPage();
      const before = calls.length;
      await doc.goto(root + path);
      assert(!frame(doc));
      assert.equal(calls.length,before);
      await doc.close();
    }
    // Lower controls and the public history carousel change only sample editions.
    await p.click('#today .times .next');
    await p.locator('#today .times [aria-label=Morning]').press('Enter');
    await p.click('#today .times [aria-label=Evening]');
    await p.click('#today .earlier');
    await p.click('.previous .pager [aria-label="Next sample"]');
    await p.click('.previous .pager [aria-label="Previous sample"]');
    await p.click('.previous .back');
    await child.waitForFunction(() => actions.length >= 13, null, {polling:50});
    assert.deepEqual(await child.evaluate(() => actions.slice(6)), [
      'statify.home.edition_preview','statify.home.edition_preview','statify.home.edition_preview',
      'statify.home.navigation','statify.home.edition_preview','statify.home.edition_preview','statify.home.navigation']);
    await p.locator('#switcher button').first().press('Enter');
    await child.waitForFunction(() => actions.length >= 14, null, {polling:50});
    assert.equal(await child.evaluate(() => actions[13]), 'statify.home.edition_preview');
    const other = await context.newPage();
    other.setDefaultTimeout(7000);
    await other.emulateMedia({reducedMotion:'no-preference'});
    await other.goto(root + '/motion-studio');
    await waitForAction(other);
    for (const effect of ['wings','drift','paper','beam']) {
      const button = other.locator('button[data-effect=' + effect + ']');
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'false');
    }
    await frame(other).waitForFunction(() => actions.length >= 5, null, {polling:50});
    assert.deepEqual(await frame(other).evaluate(() => actions), [
      'statify.studio.page_view',...Array(4).fill('statify.studio.motion_changed')]);
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    assert.match(await p.locator('#usage-note').innerText(), /preview controls/);
    await toggle.focus();
    await toggle.scrollIntoViewIfNeeded();
    assert((await toggle.boundingBox()).height >= 44);
    if (process.env.PREVIEW) await p.screenshot({path:process.env.PREVIEW});
    await context.setOffline(true);
    await p.keyboard.press('Space');
    await other.waitForFunction(() => !document.querySelector('iframe'));
    await context.setOffline(false);
    assert.equal(await toggle.getAttribute('aria-checked'),'false');
    await other.close();
    // Hold the isolated script while trusted actions arrive. A withdrawal
    // must discard pending labels even if the same tab later opts in again.
    const releaseOld = pauseReceiver();
    try {
      await toggle.click();
      await p.click('#beta-enrol');
      await toggle.click();
      assert.equal(await toggle.getAttribute('aria-checked'),'false');
      assert(!frame(p));
    } finally { releaseOld(); }
    const release = pauseReceiver();
    try {
      await toggle.click();
      await p.waitForSelector('iframe',{state:'attached'});
      await p.click('.beta-feedback a');
      await p.locator('#themes button').last().press('Enter');
      await p.click('#stay');
      await p.click('#today .feedback [aria-label=Helpful]');
      await p.click('#bookmark');
      await p.evaluate(() => document.querySelector('#beta-enrol').click());
      await p.locator('#beta-group').press('Enter');
      await p.click('.beta-steps .play-badge img');
      for (let i = 0; i < 10; i++) await p.locator('#theme').press('Enter');
      await p.click('#beta-enrol');
    } finally { release(); }
    await waitForAction(p);
    const resumed = frame(p);
    await resumed.waitForFunction(() => actions.length >= 12, null, {polling:50});
    await p.click('#beta-enrol');
    await resumed.waitForFunction(() => actions.length >= 13, null, {polling:50});
    assert.deepEqual(await resumed.evaluate(() => actions), [
      'statify.home.page_view','statify.home.group_link','statify.home.store_link',
      ...Array(9).fill('statify.home.theme_changed'),'statify.home.opt_in_link']);
    await toggle.click();
    assert(!frame(p));
    const total = calls.length;
    for (const route of ['/','/motion-studio','/docs/product.html','/not-a-page']) {
      await p.goto(root + route);
      assert(!frame(p));
      assert.equal(await p.locator('#usage').getAttribute('aria-checked'),'false');
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    }
    assert.equal(calls.length,total);
    await p.goto(root + '/motion-studio');
    await p.click('#usage');
    await p.waitForSelector('iframe',{state:'attached'});
    await p.frameLocator('iframe').locator('head script[src*=js-cdn]').waitFor({state:'attached'});
    await waitForAction(p);
    assert.deepEqual(await frame(p).evaluate(() => actions),['statify.studio.page_view']);
    for (const [name,value] of [['globalPrivacyControl',true],['doNotTrack','1'],['storage',null]]) {
      const fresh = await context.newPage();
      await fresh.addInitScript(([name,value])=>{
        if(name==='storage') Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}});
        else Object.defineProperty(navigator,name,{value});
      },[name,value]);
      await fresh.goto(root + '/');
      assert(!frame(fresh));
      await fresh.close();
    }
    // Unsupported origins cannot boot the frame, even with a fresh default.
    const beforeAliases = calls.length;
    const unsupported = await context.newPage();
    for (const path of ['/','/motion-studio','/docs/privacy.html']) {
      await unsupported.goto(www + path);
      assert(!frame(unsupported));
      assert(await unsupported.locator('#usage').isHidden());
    }
    await unsupported.close();
    assert.equal(calls.length,beforeAliases);

    // A readable localStorage object can still refuse writes.
    const blocked = await context.newPage();
    await blocked.addInitScript(() => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function(...args) {
        if (this === localStorage) throw new DOMException('Full', 'QuotaExceededError');
        return write.apply(this,args);
      };
    });
    await blocked.goto(root + '/docs/privacy.html');
    assert(!frame(blocked));
    assert(await blocked.locator('#usage').isDisabled());
    assert.match(await blocked.locator('#usage-note').innerText(), /storage/);
    await blocked.close();
    assert.equal(calls.length,beforeAliases);

    // Fill the test origin to Chromium's real limit. Growing 'on' into
    // 'off' now fails, but revoking by removal must still persist.
    const second = await context.newPage();
    await second.goto(root + '/');
    await waitForAction(second);
    const quota = await p.evaluate(fillStorage);
    assert(quota > 0 && quota < 16 * 1024 * 1024 - 1);
    const beforeOff = calls.length;
    await context.setOffline(true);
    await p.click('#usage');
    await second.waitForFunction(() => !document.querySelector('iframe'));
    assert.equal(await p.evaluate(() => localStorage.getItem('statify.usage.opt-in.v1')), null);
    await context.setOffline(false);
    await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    assert(!frame(p));
    await p.reload();
    assert(!frame(p));
    await p.evaluate(() => localStorage.removeItem('qa-fill'));
    await second.reload();
    assert(!frame(second));
    assert.equal(calls.length,beforeOff);
    await p.click('#usage');
    await second.waitForSelector('iframe',{state:'attached'});
    await second.frameLocator('iframe').locator('head script[src*=js-cdn]').waitFor({state:'attached'});
    await waitForAction(second);

    // If policy forbids removal too, close the other tab's frame, keep
    // the unsaved choice through a restore and persist it once possible.
    for (const tab of [p,second]) {
      await tab.evaluate(() => {
        for (const method of ['setItem','removeItem']) {
          const original = Storage.prototype[method];
          Storage.prototype[method] = function(...args) {
            if (this === localStorage) throw new DOMException('Denied','SecurityError');
            return original.apply(this,args);
          };
        }
      });
    }
    await p.click('#usage');
    await second.waitForFunction(() => !document.querySelector('iframe'));
    assert.match(await p.locator('#usage-note').innerText(), /could not save/);
    await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    assert(!frame(p));
    const beforeRecovery = calls.length;
    await p.reload();
    assert(!frame(p));
    assert.equal(await p.evaluate(() => localStorage.getItem('statify.usage.opt-in.v1')), 'off');
    await second.reload();
    assert(!frame(second));
    assert.equal(calls.length,beforeRecovery);
    await p.close();
    await second.close();
    await context.unrouteAll({behavior:'wait'});
    assert.deepEqual(errors,[]);
    console.log('Default on, legacy choices, early queue limit, preference reset, preview controls, Studio effects, isolation, canary, keyboard, offline withdrawal, cross-tab, reload, re-enable, GPC, DNT, unsupported hosts, blocked writes, full quota and recovery passed.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
