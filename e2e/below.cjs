// The Deep Stacks: find the stairs, go down, clear the floor, and come back up, all by clicking.
const { chromium } = require('playwright'), assert = require('assert'); const url = process.env.URL || 'http://localhost:4173/';
async function run(b, w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(), errors = [], big = w > 1000; p.setDefaultTimeout(7000);
  p.on('pageerror', e => errors.push(String(e.stack))); p.on('console', m => m.type() === 'error' && errors.push(m.text())); const get = (f, a) => p.evaluate(f, a);
  await p.goto(url + '?test'); await get(() => document.querySelector('[data-act="jump:day20"]').click()); await p.waitForTimeout(400); if (await get(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape');
  const clear = () => get(() => { document.getElementById('test').style.display = 'none'; document.getElementById('toasts').style.display = 'none'; dispatchEvent(new Event('resize')); });
  await get(() => { const s = library.s; if (s.phase !== 'writing') document.querySelector('[data-act=begin]').click(); library.s.characters.fireHold = true; library.s.characters.jobs.shelves = null; }); await clear();
  assert.equal(await p.locator('#tabs [data-act="go:below"]').count(), 0, 'no stairs yet');
  await get(() => { library.s.rail.trips = 2; library.s = { ...library.s }; }); await p.waitForSelector('#tabs [data-act="go:below"]'); assert.match(await get(() => document.getElementById('toasts').textContent), /stairs/);
  await p.click('#tabs [data-act="go:below"]'); await p.waitForTimeout(500);
  const panel = async k => { if (big) { await p.click(`.thing[data-k="${k}"] .plate`); await p.waitForSelector('aside.look'); } };
  await panel('behind'); await panel('ahead'); await panel('floor'); const card = p.locator('.floorcard'); assert.match(await card.textContent(), /Floor 1.*No candle will burn.*books in one library/s);
  await p.click('.floorcard [data-act="godown"]'); assert.match(await card.textContent(), /after the next fire/); await p.click('.floorcard [data-act="godown"]'); assert.equal(await get(() => library.s.below.next), false); await p.click('.floorcard [data-act="godown"]');
  // a fire, and down
  await get(() => { const s = library.s; s.phase = 'shelving'; s.below.on = 0; library.s = { ...s }; }); await p.waitForTimeout(300); assert.match(await get(() => [...document.querySelectorAll('[data-act=begin]')].map(x => x.textContent).join()), /floor 1/);
  await p.locator('[data-act=begin]:visible').first().click(); await p.waitForTimeout(600); assert.equal(await get(() => library.s.below.on), 1); await clear();
  if (big) assert.match(await p.locator('#chips [data-k=floor]').textContent(), /Floor 1: \d+ of \d+ books/);
  await p.click('#chips [data-k=floor]'); await p.waitForSelector('.floorcard [data-act=comeup]'); assert.equal(await get(() => library.s.desk.candle), null, 'the candle’s out');
  // clear it
  await get(() => { const s = library.s; s.shelves.slots = s.shelves.slots.map(() => null); library.s = { ...s }; s.desk.helpers.quill = 400; s.desk.helpers.typesetter = s.desk.helpers.scribe = s.desk.helpers.binder = 300; s.desk.book.done = s.desk.book.need.times(1e9); });
  await p.waitForFunction(() => library.s.below.done === 1); await p.waitForTimeout(300); assert.match(await get(() => document.getElementById('toasts').textContent), /Floor 1 is cleared/); assert.equal(await get(() => library.s.phase), 'writing');
  await p.click('#tabs [data-act="go:below"]').catch(() => {}); await p.waitForTimeout(300); if (big && !(await card.count())) await panel('floor'); assert.match(await card.textContent(), /Floor 2/);
  // coming back up
  await get(() => { const s = library.s; s.below.on = 1; library.s = { ...s }; }); await p.click('[data-act=comeup]'); assert.equal(await get(() => library.s.below.on), 2);
  // it's all kept
  await get(() => document.querySelector('[data-act="go:desk"]').click()); await p.reload(); await p.waitForTimeout(400); assert.equal(await get(() => library.s.below.done), 1, 'saved');
  const wide = await get(() => document.documentElement.scrollWidth - innerWidth); assert(wide <= 0, `no sideways scrolling: ${wide}`); assert.deepEqual(errors, [], `${w}x${h}`); await p.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([run(b, 1440, 900), run(b, 1280, 640), run(b, 390, 844)]); await b.close(); console.log('below ok'); })().catch(e => { console.error(e); process.exit(1); });
