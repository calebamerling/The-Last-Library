// The computer layout: the panel beside the desk, the desk that follows you, the jump bar, and the keys.
const { chromium } = require('playwright'); const assert = require('assert'); const URL = process.env.URL || 'http://localhost:4173/';
async function run(b, name, viewport) {
  const p = await (await b.newContext({ viewport })).newPage(), errors = []; p.setDefaultTimeout(6000); p.on('pageerror', e => errors.push(String(e)));
  const get = (f, a) => p.evaluate(f, a), tab = async t => { await p.click(`#tabs [data-act="tab:${t}"], #tabs button:text-is("${t[0].toUpperCase() + t.slice(1)}")`); await p.waitForTimeout(120); };
  await p.goto(URL + '?test'); assert(await get(() => !document.querySelector('#peeks section') && document.getElementById('desk').classList.contains('norail')), 'a new game has an empty panel');
  await p.evaluate(() => document.querySelector('[data-act="jump:day20"]').click()); await p.waitForTimeout(500); await p.keyboard.press('Escape');
  await get(() => { document.getElementById('test').style.display = document.getElementById('toasts').style.display = 'none'; const s = library.s; if (s.phase !== 'writing') document.querySelector('[data-act=begin]')?.click(); s.phase = 'writing'; s.stats.reveal.garden = s.stats.reveal.pets = s.stats.reveal.quill = true; s.charred.words.fire = s.charred.words.moon = 1; s.genres.pick = 'sea'; s.garden.plots = [{ id: 'fire', grown: 9, ready: true, picked: false }, { id: 'moon', grown: 1, ready: false, picked: false }]; s.garden.ink = { sea: 24 }; s.garden.left = 0; s.pets.eggs = [{ id: 'moth', warm: 100 }]; s.pets.wrap = null; s.desk.words = s.desk.words.plus(1e30); library.view.tab = 'desk'; library.draw(); });
  // a knock doesn't move the desk when nothing else is in the column
  assert(await get(() => { const s = library.s, g = s.stats.reveal.garden, r = s.stats.reveal.pets, e = s.pets.eggs, o = s.pets.out; s.stats.reveal.garden = s.stats.reveal.pets = false; s.pets.eggs = []; s.pets.out = null; library.draw(); const ok = document.getElementById('desk').classList.contains('norail') && document.getElementById('door').parentElement.className === 'side'; s.stats.reveal.garden = g; s.stats.reveal.pets = r; s.pets.eggs = e; s.pets.out = o; library.draw(); return ok && document.getElementById('door').parentElement.id === 'rail'; }), 'the visitor waits in the right place');
  // beside the desk
  await p.click('.vial[data-k=sea]'); assert(await get(() => library.s.garden.left > 0 && library.s.garden.ink.sea < 24), 'ink pours from the panel');
  await p.click('#peeks [data-k=tuck]'); assert.equal(await get(() => library.s.pets.wrap?.id), 'fire', 'a plant tucks round the egg from the panel');
  // keys
  const hires = () => get(() => library.s.desk.hired.quill), n = await hires(); await p.keyboard.press('q'); assert((await hires()) > n, 'Q hires a quill');
  // the desk comes too, and works
  for (const t of ['shelves', 'garden', 'pets', 'characters']) {
    await tab(t); const at = await get(() => ({ dock: document.body.classList.contains('docked'), over: document.documentElement.scrollWidth - innerWidth, w: document.querySelector('#write').getBoundingClientRect(), r: document.getElementById('room').getBoundingClientRect(), d: document.getElementById('desk').getBoundingClientRect(), room: document.querySelector('#scene canvas').getBoundingClientRect().width, next: document.getElementById('next').parentElement.id }));
    assert(at.dock && at.w.width > 90 && at.w.bottom <= viewport.height, `${t}: Write is on screen`); assert(at.over <= 0, `${t}: sideways scroll`); assert(at.r.left >= at.d.right, `${t}: the room overlaps the desk`); assert.equal(at.room, viewport.width, `${t}: the backdrop fills the window`); assert.equal(at.next, 'desk');
  }
  await p.keyboard.press('q'); const m = await hires(); assert(m > n + 1, 'keys work from another room');
  // jumping down a long room
  await tab('shelves'); const jump = p.locator('#jump button'); assert(await jump.count() >= 3, 'the shelves have a jump bar'); await get(() => { window.still = 0; let y = -1, n = 0; const t = setInterval(() => { n = scrollY === y && y > 0 ? n + 1 : 0; y = scrollY; if (n > 5) { window.still = 1; clearInterval(t); } }, 80); }); await jump.nth(2).click(); await p.waitForFunction(() => window.still);
  const top = await get(() => [...document.querySelectorAll('#room section > h3')].filter(h => h.offsetParent)[2].getBoundingClientRect().top); const lo = await get(() => document.getElementById('jump').getBoundingClientRect().bottom); assert(top >= lo && top < lo + 90, `it scrolls to just under the bar: ${top} ${lo}`); assert.equal(await jump.nth(2).getAttribute('aria-current'), 'true'); assert(await get(() => document.getElementById('write').getBoundingClientRect().top > 50), 'the desk stays put');
  // numbers go to rooms, and a smaller window puts everything back
  await p.keyboard.press('1'); await p.waitForTimeout(100); assert.equal(await get(() => library.view.tab), 'town'); assert(!await get(() => document.body.classList.contains('docked')));
  await tab('shelves'); await p.setViewportSize({ width: 1000, height: 700 }); await p.waitForTimeout(300); assert(await get(() => !document.body.classList.contains('docked') && document.getElementById('desk').hidden && document.getElementById('jump').hidden && document.getElementById('next').parentElement.tagName === 'MAIN'), 'narrow goes back to one room at a time');
  await p.setViewportSize(viewport); await p.waitForTimeout(300); assert(await get(() => document.body.classList.contains('docked'))); await tab('desk'); assert(await get(() => document.getElementById('page').offsetHeight > 200 && document.getElementById('next').parentElement.tagName === 'MAIN'), 'the desk comes back whole');
  assert.deepEqual(errors, []); console.log('ok', name);
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'laptop', { width: 1366, height: 768 }), run(b, 'monitor', { width: 1920, height: 1080 }), run(b, 'just wide enough', { width: 1200, height: 700 }), run(b, 'very wide', { width: 2560, height: 1300 })]); } catch (e) { console.error(e); process.exitCode = 1; } await b.close(); })();
