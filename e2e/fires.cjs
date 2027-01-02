// Somebody at the Fire desk and somebody at Shelves: fires light at the number you set, and the library always opens again.
const { chromium } = require('playwright'), assert = require('assert'); const url = process.env.URL || 'http://localhost:4173/';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), errors = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(String(e))); const look = require('./lib/look.cjs')(p);
  await p.goto(url + '?test'); await p.click('[data-act="jump:day20"]'); await p.waitForTimeout(500); if (await p.evaluate(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape');
  const get = f => p.evaluate(f), crowd = () => get(() => { const h = library.s.desk.helpers; h.quill = h.typesetter = h.scribe = h.binder = 900; });
  await get(() => { const s = library.s, c = s.characters; c.tree.m2 = c.tree.m3 = true; for (const id of ['ada', 'mote', 'wick']) c.met[id] = { level: 3, work: 0, scene: 0, tenure: 0 }; c.jobs = { fire: 'wick', shelves: 'mote' }; c.fireBy = 'books'; c.fireAt = 500; c.fireHold = false; s.wing.open = []; s.phase = 'shelving'; s.shelves.slots = s.shelves.slots.map((x, i) => (i ? null : { a: 'ordinary_fire' })); library.view.tab = 'shelves'; library.draw(); }); await p.click('[data-act=begin]');
  await p.click('#tabs [data-act="go:characters"]'); await look('job:fire'); await p.waitForSelector('text=will light it at 498'); await p.click('[data-act="seat:fire:"]'); await get(() => { const c = library.s.characters; c.jobs.fire = 'ada'; c.fireAt = 12; c.fireHold = true; });
  // at the number you set, and again after that, with nobody touching anything
  await p.click('#tabs [data-act="go:desk"]'); await crowd(); await p.waitForFunction(() => library.s.desk.books >= 12); const was = await get(() => library.s.shelves.burns);
  await get(() => { library.s.characters.fireHold = false; }); for (const n of [1, 2]) { await p.waitForFunction(n => library.s.shelves.burns >= n, was + n, { timeout: 12000 }); assert.equal(await get(() => library.s.phase), 'writing'); await crowd(); }
  // one you light yourself: the shelf goes back and the next library opens
  const burn = async how => { await get(() => { library.s.characters.fireHold = true; }); await crowd(); await p.waitForFunction(() => library.s.desk.clock > 6 && library.s.desk.books > 2); await p.click('[data-act=burn]'); const k = await p.$('#dlg [data-act^="keep:"]:not([aria-disabled=true])'); if (k) await k.click(); await p.click(how); await p.waitForSelector('#haul', { timeout: 15000 }); };
  const shelf = await get(() => JSON.stringify(library.s.shelves.slots));
  await burn('[data-act=ignite]'); await p.waitForSelector('text=the next library’s open'); assert.equal(await get(() => library.s.phase), 'writing'); assert.equal(await get(() => JSON.stringify(library.s.shelves.slots)), shelf); await p.click('#dlg [data-act=cancel]'); assert.equal(await get(() => library.view.tab), 'desk');
  // unless you say you'd like to stop
  await burn('[data-act="ignite:stop"]'); assert.equal(await get(() => library.s.phase), 'shelving'); await p.click('#dlg [data-act=cancel]'); await p.click('[data-act=begin]'); assert.equal(await get(() => library.s.phase), 'writing');
  assert.deepEqual(errors, []); await b.close(); console.log('The fires pass');
})().catch(e => { console.error(e); process.exit(1); });
