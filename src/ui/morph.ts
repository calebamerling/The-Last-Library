/** Update `el`'s children to match an HTML string, keeping existing nodes (and focus, and half-pressed buttons). */
export function paint(el: Element, html: string) {
  const store = el as Element & { __html?: string };
  if (store.__html === html) return;
  store.__html = html;
  const t = document.createElement('template');
  t.innerHTML = html;
  morph(el, t.content);
}
function morph(from: Node, to: Node) {
  const a = [...from.childNodes], b = [...to.childNodes];
  for (let i = 0; i < b.length; i++) {
    const x = a[i], y = b[i];
    if (!x) { from.appendChild(y); continue; }
    if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x instanceof Element && x.getAttribute('data-k') !== (y as Element).getAttribute('data-k'))) { from.replaceChild(y, x); continue; }
    if (x.nodeType === 3) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; continue; }
    if (x instanceof Element && y instanceof Element) {
      for (const at of [...x.attributes]) if (!y.hasAttribute(at.name)) x.removeAttribute(at.name);
      for (const at of [...y.attributes]) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value);
      if (!x.hasAttribute('data-own')) morph(x, y);
    }
  }
  for (let i = b.length; i < a.length; i++) from.removeChild(a[i]);
}
export const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
