// Every picture in the game, drawn as small line engravings. No image files.
const svg = (box: string, d: string, cls = '') => `<svg viewBox="${box}" aria-hidden="true" class="${cls}">${d}</svg>`;
const c = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** One emblem for each story, stamped in gilt on its cover. */
export const EMBLEM: Record<string, string> = {
  ordinary_fire: 'M24 5c2 9 13 14 13 25a13 13 0 0 1-26 0C11 20 22 15 24 5ZM24 22c1 5 5 7 5 12a5 5 0 0 1-10 0c0-5 4-7 5-12Z',
  insistent_hand: 'M19 27V11a3 3 0 0 1 6 0v11l10 3c3 1 4 3 3 6l-3 11H21L10 30c-1-3 2-5 4-3l5 5M15 8l-4-4M22 5V1M29 8l4-4',
  no_hands: 'M7 23 24 8l17 15M11 20v21h26V20' + c(24, 28, 7),
  faithful_moth: 'M24 14v22M24 18C14 6 4 12 8 20c2 5 10 6 16 4M24 18c10-12 20-6 16 2-2 5-10 6-16 4M24 25c-8 0-13 6-9 11 4 3 8-3 9-8M24 25c8 0 13 6 9 11-4 3-8-3-9-8M24 14l-5-8M24 14l5-8',
  restless_light: 'M20 24h8v15h-8ZM24 8c1 5 4 6 4 9a4 4 0 0 1-8 0c0-3 3-4 4-9ZM11 34C2 27 7 15 15 15M12 11l4 4-4 4M37 20c9 7 4 18-5 18M36 42l-4-4 4-4',
  dark_chapter: 'M29 4a10 10 0 1 0 9 16A13 13 0 0 1 29 4ZM7 31c6-3 12-3 17 1 5-4 11-4 17-1v11c-6-3-12-3-17 1-5-4-11-4-17-1ZM24 32v11',
  unfinished: 'M12 5h24v28l-5-4-4 6-5-5-5 6-5-4ZM17 12h14M17 18h14M17 24h7',
  short_goodbye: 'M7 18h34v22H7ZM18 18v-6h12v6M7 27h34M22 25h4v5h-4ZM12 18v22M36 18v22',
  would_not_close: 'M24 41C14 35 7 30 5 18c8 2 15 9 19 23ZM24 41c10-6 17-11 19-23-8 2-15 9-19 23ZM24 41C16 28 13 17 16 6c6 7 8 16 8 35ZM24 41c8-13 11-24 8-35-6 7-8 16-8 35Z',
  miser: 'M10 35h28v6H10ZM12 29h24v6H12ZM10 23h28v6H10Z' + c(24, 13, 8) + 'M21 17l3-8 3 8M22 14.500h4',
  staff_of_one: c(24, 13, 6) + 'M20 19c0 8-3 12-6 16h20c-3-4-6-8-6-16M11 41h26v-6H11Z',
  locked_door: 'M12 42V17a12 12 0 0 1 24 0v25ZM7 42h34M24 26v7' + c(24, 24, 2.5) + 'M16 42V18a8 8 0 0 1 16 0v24',
  night_shift: 'M12 41h22M23 41V27M12 27l6-14h10l6 14ZM38 6a5 5 0 1 0 5 8 6 6 0 0 1-5-8ZM18 31v5',
  two_clerks: c(16, 16, 6) + c(32, 16, 6) + 'M5 40c0-10 4-15 11-15 3 0 6 2 8 5 2-3 5-5 8-5 7 0 11 5 11 15ZM24 30v10',
  letter_never_sent: 'M6 12h36v25H6ZM6 12l18 15 18-15M6 37l14-13M42 37 28 24',
  census: 'M13 41V20a11 11 0 0 1 22 0v21l-4-4-3 4-4-4-4 4-3-4ZM20 19v4M28 19v4M22 29c1-2 3-2 4 0',
  clockmaker: c(24, 25, 15) + 'M24 15v10l7 5M24 4v6M20 4h8M36 10l3-3',
  bonfire: 'M9 42 39 33M39 42 9 33M24 4c2 8 11 11 11 20a11 11 0 0 1-22 0c0-9 9-12 11-20ZM19 22h10v8H19ZM19 22l5 4 5-4',
  borrowed_name: 'M7 17h34v20H7ZM20 17v-7h8v7M13 25h11M13 31h22M30 25h5',
  second_copy: 'M8 5h21v29H8ZM18 34v9h22V13H29M13 12h11M13 18h11M13 24h7',
  polite_curse: 'M24 4C14 4 9 11 9 18c0 5 2 8 5 10v6h20v-6c3-2 5-5 5-10 0-7-5-14-15-14ZM20 34v-4M28 34v-4M24 41l-8-3v7ZM24 41l8-3v7Z' + c(18, 19, 3) + c(30, 19, 3),
  hungry_atlas: c(24, 24, 17) + 'M8 27l4-5 4 6 4-6 4 6 4-6 4 6 4-6 4 5M12 13c7 4 17 4 24 0M24 7v15',
  silence: 'M11 34c5-5 3-19 13-19s8 14 13 19ZM24 15v-5M20 37a4 4 0 0 0 8 0M7 6l34 37',
  understudy: 'M9 9c10 4 20 4 30 0v15c0 10-7 16-15 19C16 40 9 34 9 24ZM15 21c2-3 5-3 7 0M26 21c2-3 5-3 7 0M17 30c5 5 9 5 14 0',
  tide_table: 'M4 28c5-5 9-5 13 0s9 5 13 0 9-5 14 0M4 37c5-5 9-5 13 0s9 5 13 0 9-5 14 0' + c(24, 12, 7) + 'M24 5a9 9 0 0 1 0 14',
  inheritance: c(16, 17, 9) + 'M22 24l18 18M32 34l4-4M37 39l4-4' + c(16, 17, 3),
  umbrella: 'M24 8C13 8 5 16 5 27c4-3 8-3 10 0 3-3 6-3 9 0 3-3 6-3 9 0 2-3 6-3 10 0C43 16 35 8 24 8ZM24 3v5M24 27v12a4 4 0 0 1-8 0',
  rehearsal: 'M5 7h38M8 7c0 15 0 21-2 34 9-3 14-15 14-34M40 7c0 15 0 21 2 34-9-3-14-15-14-34M18 41h12M24 32v9',
  mirror: 'M24 4c-9 0-13 7-13 15s4 15 13 15 13-7 13-15S33 4 24 4ZM24 34v9M15 43h18M18 14l6-5M18 22l11-10',
  last_proof: 'M11 5h26v38H11ZM16 12h16M16 18h16M16 24h6' + c(28, 32, 7) + 'M25 32l2 3 5-5',
  stairwell: 'M6 9h9v8h8v8h8v8h8v9M6 9v33h33M12 4h8M38 20v6M35 23l3 4 3-4',
  lost_property: 'M13 18h22v25H13ZM17 18v-5a7 7 0 0 1 14 0v5M35 24h7l3 5-3 5h-7M39 29h1M18 27h10M18 33h7',
  smaller_library: 'M5 7h17v34H5ZM43 7H26v34h17ZM22 9q2 2 4 0M30 20h9v13h-9ZM30 24h9M33 20v4M36 20v4M10 14h7M10 20h7M10 26h7',
  // cursed books
  debts: 'M24 7v34M14 41h20M8 13h32M8 13 2 27h12ZM40 13l-6 14h12Z',
  blind_codex: 'M5 20c10 14 28 14 38 0M11 28l-4 6M19 32l-2 7M29 32l2 7M37 28l4 6',
  hymnal: 'M4 24c9-8 14-8 20-4 6-4 11-4 20 4-9 10-31 10-40 0ZM13 16v17M20 15v19M28 15v19M35 16v17',
  hourglass: 'M11 5h26M11 43h26M14 5c0 11 8 13 8 19s-8 8-8 19M34 5c0 11-8 13-8 19s8 8 8 19M18 40c4-6 8-6 12 0M24 24v8',
  one_street: 'M3 41h42M5 41V20l7-8 7 8v21M19 41V16l6-9 6 9v25M31 41V22l6-7 6 7v19M10 26h4v5h-4ZM23 20h4v6h-4ZM35 27h4v5h-4Z',
  diary: 'M12 20h24v21H12ZM16 20v-6a8 8 0 0 1 16 0v6M24 31v5' + c(24, 29, 2.5),
  primer: 'M7 42 24 5l17 37M12 31l4-5 4 6 4-6 4 6 4-6 4 5M24 5v9',
  long_goodbye: 'M24 24c-4-7-8-10-12-10a10 10 0 0 0 0 20c4 0 8-3 12-10 4-7 8-10 12-10a10 10 0 0 1 0 20c-4 0-8-3-12-10Z',
  almanac: c(24, 30, 8) + 'M24 18v-5M13 23l-4-4M35 23l4-4M10 33H5M43 33h-5M6 43h36M17 6h14M20 2h8',
  unopened: 'M11 5h24a3 3 0 0 1 3 3v35H11ZM17 5v38M6 15l36 20M6 35l36-20' + c(24, 25, 4),
};
export const CLOTH = ['#74251b', '#1f4b3e', '#29406a', '#875a1b', '#5b2c57', '#1d515c', '#525a25', '#6b3a1e'];
const order = Object.keys(EMBLEM);
/** A bound book with its emblem. Each edition adds more gilt. */
export function cover(id: string, edition = 1, cls = ''): string {
  return `<span class="cover ${cls}" data-ed="${edition}" style="--cloth:${CLOTH[(order.indexOf(id) * 3 + 8) % 8]}" aria-hidden="true">${svg('0 0 48 48', `<path d="${EMBLEM[id] ?? EMBLEM.unfinished}"/>`, 'emblem')}</span>`;
}

// ---------- people, lit from one side by a candle ----------
const bust = '<path d="M26 47c0 6-1 8-5 10-9 3-15 8-16 23h70c-1-15-7-20-16-23-4-2-5-4-5-10Z"/>';
const face = '<path d="M40 14c10 0 15 7 15 17 0 12-7 21-15 21s-15-9-15-21c0-10 5-17 15-17Z"/>';
/** shape: the silhouette. glow: the one thing about them that catches the light. */
const WHO: Record<string, { back: string; shape: string; glow: string }> = {
  wick: { back: '#6b2a17', shape: bust + face + '<path d="M22 30c-3-16 6-24 18-24s21 8 18 24c-3-6-8-9-18-9s-15 3-18 9Z"/><circle cx="40" cy="6" r="6"/>', glow: '<path class="lit" d="M62 66V52M62 50c-4-4 0-7 0-11 3 4 5 8 0 11Z"/>' },
  pell: { back: '#2b4636', shape: bust + face + '<path d="M17 25h46l-3-5H51L50 4H30l-1 16h-9ZM29 41c4 6 18 6 22 0 1 9-4 13-11 13s-12-4-11-13Z"/>', glow: '<path class="lit" d="M60 71c4-3 2-11 7-11s3 8 7 11ZM65 74h4"/>' },
  nobody: { back: '#3d3a52', shape: '<path d="M28 57c-9 3-20 8-21 23h66c-1-15-12-20-21-23l-4 5H32Z"/><path d="M24 22c0-11 7-17 16-17s16 6 16 17l4 5H20Z"/>', glow: '<path class="lit" d="M30 57c5 5 15 5 20 0M40 64v1M40 71v1M24 23h32"/>' },
  osric: { back: '#1f4654', shape: bust + face + '<path d="M22 24c1-10 8-15 18-15s17 5 18 15l4 4H18Z"/>', glow: '<path class="lit" d="M62 44c-6-7-11-2-8 2 2 3 6 2 8 0 2 2 6 3 8 0 3-4-2-9-8-2ZM62 43v8"/>' },
  juno: { back: '#274066', shape: bust + face + '<path d="M23 34C18 16 28 6 41 7c13 0 20 9 17 20 7 3 8 12 4 22-4-6-7-14-8-22-10 2-22-2-27-7-2 4-3 8-4 14Z"/>', glow: '<path class="lit" d="M14 76V62h9v14M12 62h13M15 62v-7h7v7M12 57 3 53M25 57l9-4"/>' },
  mote: { back: '#35412a', shape: bust + face + '<path d="M24 26c0-11 6-16 16-16s16 5 16 16Z"/><path d="M17 27h46l-5 7H22Z"/>', glow: '<path class="lit" d="M22 30h36M30 38h7v5h-7ZM43 38h7v5h-7ZM37 40h6"/>' },
  ada: { back: '#5d2c46', shape: bust + face + '<path d="M23 36C17 18 27 8 40 8s23 10 17 28c-2-9-7-14-15-16-9 2-16 6-19 16Z"/><circle cx="55" cy="10" r="7"/>', glow: '<path class="lit" d="M48 15 66 2M66 2c-1 5-4 8-8 7"/>' },
  pip: { back: '#7a4b1b', shape: bust + face + '<path d="M24 32c-4-15 4-22 16-22s20 7 16 22c-4-7-8-10-16-10s-12 3-16 10ZM22 30c-8 2-11 12-8 20 5-2 9-10 9-16ZM58 30c8 2 11 12 8 20-5-2-9-10-9-16Z"/>', glow: '<path class="lit" d="M52 64h16v10H52ZM57 64v10M61 68h4M61 71h4"/>' },
  vane: { back: '#49361f', shape: bust + face + '<path d="M25 27C24 13 32 9 41 10c10 0 16 6 14 17-4-6-9-8-14-7-7 0-13 2-16 7ZM28 50l12 8 12-8 3 12H25Z"/>', glow: '<path class="lit" d="M30 61l10 5 10-5-2 9-8-4-8 4Z"/>' },
  nell: { back: '#274d47', shape: bust + face + '<path d="M19 44C14 20 24 6 40 6s26 14 21 38c-4 2-6 0-7-4 2-9 0-15-5-19-7 3-16 3-21 0-3 5-4 11-2 19-1 4-3 6-7 4Z"/>', glow: '<path class="lit" d="M58 60h14v9H66l-4 4v-4h-4ZM62 64.500h6"/>' },
};
export function portrait(id: string): string {
  const p = WHO[id] ?? WHO.nobody;
  return `<span class="portrait" aria-hidden="true" style="--back:${p.back}">${svg('0 0 80 80', `<g class="rim" transform="translate(-2 -1)">${p.shape}</g><g class="dark">${p.shape}</g>${p.glow}`)}</span>`;
}

// ---------- the four stages ----------
export const STAGE_ART: Record<string, string> = {
  letters: svg('0 0 32 32', '<path d="M6 26 15 5h2l9 21M10 18h12M3 26h7M22 26h7"/>'),
  words: svg('0 0 32 32', '<path d="M4 9h12M20 9h8M4 16h7M15 16h13M4 23h16"/>'),
  pages: svg('0 0 32 32', '<path d="M6 4h14l6 6v18H6ZM20 4v6h6M11 15h10M11 19h10M11 23h6"/>'),
  books: svg('0 0 32 32', '<path d="M4 7c5-2 9-2 12 1 3-3 7-3 12-1v18c-5-2-9-2-12 1-3-3-7-3-12-1ZM16 8v18"/>'),
};
/** The quill that writes. Its nib is at the bottom left corner. */
export const QUILL = '<svg viewBox="0 0 90 110" aria-hidden="true"><defs><linearGradient id="qf" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#cdb283"/><stop offset=".45" stop-color="#fff6df"/><stop offset="1" stop-color="#e9c98e"/></linearGradient></defs><path d="M22 76C14 44 42 10 86 3c-2 14-8 24-15 31l6 1c-5 9-12 16-20 20l5 1C50 69 36 76 22 76Z" fill="url(#qf)"/><path d="M1 109C12 80 38 38 84 5" fill="none" stroke="#9a7440" stroke-width="2.200"/><path d="M30 62 24 52M38 52l-5-12M48 41l-4-13M58 31l-2-13M36 60l14 1M46 48l17-1M57 36l15-3" stroke="#b9955c" stroke-width=".8" fill="none"/><path d="m1 109 3-11 5 3Z" fill="#1b1220"/></svg>';
