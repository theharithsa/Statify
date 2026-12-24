// Run with playwright-core and Chromium. Production addresses are fulfilled
// locally from a Hosting emulator. Third-party requests are always stubbed.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const root = 'https://statify.today';
const alias = 'https://statify-meet.web.app';
const origin = process.env.HOSTING_EMULATOR || 'http://127.0.0.1:5002';
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('Use a local Hosting emulator');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const calls = [], errors = [];
    const marker = 'private-canary-410';
    await context.route('**/*', async route => {
      const req = route.request(), url = new URL(req.url());
      if ([root,alias].includes(url.origin)) {
        if (url.origin === alias) {
          assert.equal(req.headers().referer,undefined);
          assert(!url.href.includes(marker));
          calls.push(url.pathname);
        }
        const response = await route.fetch({url:origin + url.pathname,maxRedirects:0});
        return route.fulfill({response});
      }
      if (['js-cdn.dynatrace.com','www.googletagmanager.com'].includes(url.hostname)) {
        calls.push(url.hostname);
        return route.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},
          body:url.hostname.startsWith('js-') ?
            'window.actions=[]; window.dtrum={enterAction:n=>actions.push(n),leaveAction:()=>{}};' : ''});
      }
      errors.push(url.hostname);
      await route.abort();
    });
    const p = await context.newPage();
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.text().includes('Content Security Policy')) errors.push(m.text()); });
    p.setDefaultTimeout(7000);
    const frame = page => page.frames().find(f => f.url().startsWith(alias + '/'));
    await p.goto(root + '/?source=' + marker + '#private');
    const child = frame(p);
    await child.waitForFunction(() => window.actions?.length);
    assert.equal(await child.evaluate(() => {try {return !!parent.document;} catch {return false;}}),false);
    await p.locator('#theme').click();
    await p.locator('#try-writing').click();
    await p.fill('textarea',marker);
    await p.click('#keep');
    await p.evaluate(() => document.querySelector('iframe').contentWindow.postMessage(
      {page:'home',action:'private-canary-410'},'https://statify-meet.web.app'));
    await child.waitForFunction(() => window.actions.length >= 2);
    const events = await child.evaluate(() => ({actions,layer:JSON.stringify(window.dataLayer)}));
    assert.deepEqual(events.actions,['statify.home.page_view','statify.home.theme_changed']);
    assert(!events.layer.includes(marker));
    assert(events.layer.includes('G-5KJ8C1631K'));
    const layer = JSON.parse(events.layer);
    assert.equal(layer.filter(cmd => cmd[0] === 'config' && cmd[2].send_page_view).length,1);
    assert.equal(layer.filter(cmd => cmd[0] === 'event' && cmd[1] === 'page_view').length,0);
    assert.equal(layer.find(cmd => cmd[0] === 'consent')[2].analytics_storage,'denied');
    const other = await context.newPage();
    await other.goto(root + '/docs/privacy.html');
    await frame(other).waitForFunction(() => window.actions?.length);
    await p.locator('#usage').scrollIntoViewIfNeeded();
    if (process.env.PREVIEW) await p.screenshot({path:process.env.PREVIEW});
    await p.locator('#usage').click();
    await other.waitForFunction(() => !document.querySelector('iframe'));
    await other.close();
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
    await p.frameLocator('iframe').locator('head script[src*=js-cdn]').waitFor({state:'attached'}); await frame(p).waitForFunction(() => window.actions?.length);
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
    assert.deepEqual(errors,[]);
    console.log('Origin isolation, fixed events, cross-tab opt-out, reload, re-enable, GPC, DNT, blocked storage and canary passed.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
