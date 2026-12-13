// Line icons drawn for vidashbyOS. 24x24 grid, stroke = currentColor.
import { svg } from './util.js';

const P = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="m7.5 9.5 3 2.5-3 2.5M12.5 15h4"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17.5 5-4.5 3.5 3 3-2.5 4.5 4"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>',
  code: '<path d="m8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5M13.5 5.5l-3 13"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-.8 1.8-1.7 0-1.4-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.1c2.3 0 4-1.6 4-4.1C20.5 6.8 16.8 3.5 12 3.5Z"/><circle cx="7.8" cy="11" r="1" fill="currentColor"/><circle cx="10.5" cy="7.4" r="1" fill="currentColor"/><circle cx="15" cy="7.8" r="1" fill="currentColor"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5Z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/><circle cx="12" cy="12" r="6.2"/>',
  folder: '<path d="M3.5 7.2c0-1 .8-1.7 1.7-1.7h4.1l2 2.2h7.5c1 0 1.7.8 1.7 1.7v8.4c0 1-.8 1.7-1.7 1.7H5.2c-1 0-1.7-.8-1.7-1.7Z"/>',
  file: '<path d="M6.5 3.5h7.5l4 4v12.2c0 .5-.4.8-.8.8H6.5c-.5 0-.8-.4-.8-.8V4.3c0-.5.4-.8.8-.8Z"/><path d="M13.5 3.5v4.5h4.5M8.8 12h6.4M8.8 15h6.4M8.8 18h3.8"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="m3.8 7 8.2 6 8.2-6"/>',
  github: '<circle cx="7" cy="5.5" r="2"/><circle cx="7" cy="18.5" r="2"/><circle cx="17" cy="8" r="2"/><path d="M7 7.5v9M17 10c0 3.5-4 3.5-8.6 6.8"/>',
  linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5v6M8 7.5v.2M11.5 16.5v-6M11.5 13c0-1.6 1.1-2.6 2.5-2.6s2.3 1 2.3 2.6v3.5"/>',
  workflow: '<rect x="2.8" y="9.5" width="5" height="5" rx="1.4"/><rect x="16.2" y="4" width="5" height="5" rx="1.4"/><rect x="16.2" y="15" width="5" height="5" rx="1.4"/><path d="M7.8 12h3.2c1.4 0 1.6-5.5 3.4-5.5h1.8M11 12c1.4 0 1.6 5.5 3.4 5.5h1.8"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  chevronLeft: '<path d="m14.5 6-6 6 6 6"/>',
  chevronRight: '<path d="m9.5 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5.5M11 6l-6 6 6 6"/>',
  arrowRight: '<path d="M5 12h13.5M13 6l6 6-6 6"/>',
  x: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  check: '<path d="m5.5 12.5 4.2 4.2 8.8-9.4"/>',
  alert: '<path d="M12 3.8 2.8 19.5h18.4Z"/><path d="M12 10v4.2"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  loader: '<path d="M12 3.5a8.5 8.5 0 1 1-8.5 8.5"/>',
  imageOff: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="m4 17.5 5-4.5 3.5 3 3-2.5 4.5 4M3 3l18 18"/>',
  branch: '<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="8" r="2"/><path d="M7 8v8M17 10c0 3-3.5 3-8.5 6"/>',
  dock: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><rect x="7" y="15" width="10" height="2.5" rx="1.2"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  padlock: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
};

export function icon(name, size = 16, cls = '') {
  const body = P[name] || P.info;
  return svg(`<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`);
}

export function iconMarkup(name, size = 16, cls = '') {
  return icon(name, size, cls).outerHTML;
}

/** Large desktop folder glyph (filled at 20% with the icon colour). */
export function folderGlyph(size = 56) {
  return svg(`<svg class="glyph-folder" width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
    <path class="f-body" d="M6 15.5c0-2.2 1.8-4 4-4h11.2l4.4 4.6H46c2.2 0 4 1.8 4 4V41c0 2.2-1.8 4-4 4H10c-2.2 0-4-1.8-4-4Z" stroke-width="1.5" stroke-linejoin="round"/>
    <path class="f-line" d="M6 21.5h44" stroke-width="1.5"/>
  </svg>`);
}

/** Desktop document glyph. */
export function fileGlyph(size = 40) {
  return svg(`<svg class="glyph-file" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 4h13l8 8v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M23 4v8h8M13 19h13M13 24h13M13 29h8"/>
  </svg>`);
}
