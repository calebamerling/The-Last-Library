const svg = (d: string, extra = '') => `<svg viewBox="0 0 32 32" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON: Record<string, string> = {
  quill: svg('<path class="f" d="M27 3C15 4 8 11 7 22l3 1C20 22 27 15 27 3Z"/><path d="M4 29 21 10M12 19l6-1M15 15l5-1"/>'),
  typesetter: svg('<path class="f" d="M7 12h18v16H7z"/><path d="M7 12 11 6h18l-4 6M25 28l4-6V6M12 24l4-9 4 9M13.500 21h5"/>'),
  scribe: svg('<path class="f" d="M7 4h14l5 5v19H7z"/><path d="M21 4v5h5M11 14h11M11 18h11M11 22h7"/>'),
  binder: svg('<path class="f" d="M6 6h16a4 4 0 0 1 4 4v18H10a4 4 0 0 1-4-4z"/><path d="M6 24a4 4 0 0 1 4-4h16M11 6v14M15 11h7"/>'),
  flame: '<svg viewBox="0 0 30 42" aria-hidden="true" class="flame"><path class="o" fill="#e8622a" d="M15 1c1 8 12 12 12 24a12 12 0 0 1-24 0c0-7 4-9 5-15 3 2 4 4 4 7 3-4 4-9 3-16Z"/><path class="m" fill="#ff9f3e" d="M15 13c1 6 7 8 7 15a7 7 0 0 1-14 0c0-6 6-8 7-15Z"/><path class="i" fill="#fff0b8" d="M15 24c1 3 3 4 3 8a3 3 0 0 1-6 0c0-4 2-5 3-8Z"/></svg>',
  candle: '<svg viewBox="0 0 36 66" aria-hidden="true" class="candle"><g class="fl"><path class="o" d="M18 1c1 8 8 11 8 19a8 8 0 0 1-16 0C10 12 17 9 18 1Z"/><path class="i" d="M18 11c1 4 4 6 4 10a4 4 0 0 1-8 0c0-4 3-6 4-10Z"/><path class="b" d="M15 24a3 3 0 0 0 6 0c0-2-2-2-3-4-1 2-3 2-3 4Z"/></g><path stroke="#21130b" stroke-width="1.800" d="M18 25v7"/><path fill="#f6ead0" d="M11 32c3-2 11-2 14 0v9c2 1 2 7 0 7v8H11V44c-2 0-2-6 0-7Z"/><path fill="#cdb484" d="M20 31c2 0 4 0 5 1v9c2 1 2 7 0 7v8h-5Z"/><path fill="#d9a441" d="M4 54h28l-3 7H7Z"/><path fill="#8a5f1f" d="M7 61h22l1 3H6Z"/><path fill="none" stroke="#d9a441" stroke-width="2.200" d="M31 55c5-2 5 6-2 5"/></svg>',
  pin: svg('<path class="f" d="m19 3 10 10-5 1-5 5-1 6-11-11 6-1 5-5z"/><path d="M12 20 4 28"/>'),
  ask: svg('<path d="M11 12a5 5 0 1 1 7.500 4.300c-1.700 1-2.500 1.900-2.500 3.700M16 24.500v.1"/>'),
  menu: svg('<path d="M5 9h22M5 16h22M5 23h22"/>'),
};
