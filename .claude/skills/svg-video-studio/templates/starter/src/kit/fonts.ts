import {continueRender, delayRender, staticFile} from 'remotion';

// Be Vietnam Pro (SIL OFL) đóng gói sẵn trong public/fonts để render không cần mạng
export const FONT = 'Be Vietnam Pro';
const FILES = [
  {w: '500', file: 'fonts/bvp-500-vi.woff2', range: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB'},
  {w: '500', file: 'fonts/bvp-500-latin.woff2', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'},
  {w: '700', file: 'fonts/bvp-700-vi.woff2', range: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB'},
  {w: '700', file: 'fonts/bvp-700-latin.woff2', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'},
  {w: '800', file: 'fonts/bvp-800-vi.woff2', range: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB'},
  {w: '800', file: 'fonts/bvp-800-latin.woff2', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'}
];
if (typeof document !== 'undefined') {
  const handle = delayRender('Loading Be Vietnam Pro');
  Promise.all(FILES.map((f) => {
    const face = new FontFace(FONT, `url(${staticFile(f.file)}) format('woff2')`, {weight: f.w, unicodeRange: f.range});
    document.fonts.add(face);
    return face.load();
  })).then(() => continueRender(handle)).catch((e) => { console.error(e); continueRender(handle); });
}
