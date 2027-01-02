// The + on a special pair: both stories go up in one press, the button looks like a button, and it says why when it can't.
const { chromium } = require('playwright'); const assert = require('assert');
const url = process.env.URL || 'http://localhost:4173/';
async function run(b, name, viewport) {
  const p = await b.newPage({ viewport }), errors = []; const look = require('./lib/look.cjs')(p); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(String(e)));
  const get = f => p.evaluate(f), slots = () => get(() => library.s.shelves.slots.filter(Boolean).length);
  await p.goto(url + '?test'); await p.click('[data-act="jump:day20"]'); await p.waitForTimeout(500); if (await get(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape');
  await get(() => { const s = library.s; s.phase = 'shelving'; s.shelves.slots = s.shelves.slots.map(() => null); library.view.tab = 'shelves'; library.draw(); }); await look('pairs');
  const plus = p.locator('[data-act^="pairup"]:not([aria-disabled=true])'), box = await plus.first().boundingBox(); assert(box.height < 90 && box.width < 300, `a button that size: ${box.width} by ${box.height}`);
  await plus.first().click(); await p.waitForSelector('[data-act^="unpair"]'); assert.equal(await slots(), 1); assert(await get(() => { const x = library.s.shelves.slots.find(Boolean); return x.a && x.b; }));
  await p.click('[data-act^="unpair"]'); await p.waitForFunction(() => !library.s.shelves.slots.some(Boolean));
  await get(() => { library.s.phase = 'writing'; library.draw(); }); assert.equal(await plus.count(), 0); assert.match(await p.textContent('.pairact'), /After the next fire/);
  assert.deepEqual(errors, []); console.log('ok', name); await p.close();
}
(async () => { const b = await chromium.launch(); try { await run(b, 'computer', { width: 1440, height: 900 }); await run(b, 'phone', { width: 390, height: 844 }); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
