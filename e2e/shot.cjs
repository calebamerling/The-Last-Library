// node e2e/shot.cjs : pictures of the main screens, for a human (or Claude) to look at
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const url = process.env.URL || 'http://localhost:4173/'; fs.mkdirSync('.shots', { recursive: true });
  const b = await chromium.launch(); const errors = [];
  for (const [name, w, h] of [['phone', 390, 844], ['desk', 1280, 860]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    const snap = n => p.screenshot({ path: `.shots/${name}-${n}.png` });
    await p.goto(url + '?test'); await p.waitForTimeout(500); await snap('1-open');
    for (let i = 0; i < 90; i++) await p.keyboard.press('Space'); await p.waitForTimeout(300); await snap('2-early');
    await p.click('text="Day 3"'); await p.waitForTimeout(700); if (await p.$('dialog[open]')) await p.keyboard.press('Escape');
    if (await p.$('[data-act=begin]')) await p.click('[data-act=begin]');
    await p.evaluate(() => { library.s.desk.books = Math.max(12, library.s.desk.books); library.s.desk.clock = 900; }); await p.waitForTimeout(400); await snap('3-mid');
    await p.click('[data-act=burn]'); await p.waitForTimeout(300); await snap('4-choose'); const k = await p.$('[data-act^=keep]'); if (k) await k.click();
    await p.click('[data-act=ignite]'); await p.waitForTimeout(1900); await snap('5-fire'); await p.waitForTimeout(3600); await snap('6-saved');
    await p.click('dialog [data-act=cancel]'); await p.waitForTimeout(300); await p.screenshot({ path: `.shots/${name}-7-shelves.png`, fullPage: true });
    console.log(name, 'sideways scroll:', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.close();
  }
  console.log('errors:', errors.length ? errors : 'none'); await b.close();
})();
