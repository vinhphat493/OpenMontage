// Shared look for the true-story channel: warm flat 2D, dark-brown outlines, soft one-side shading.
// Style reference: friendly cartoon picture-book look (big heads, round eyes, rosy cheeks).
export const INK = '#3b2a24';
export const OW = 5; // outline width at scale 1

export const PAL = {
  skin: ['#ffd9b8', '#f6c49a', '#e0a77a', '#c98b5e', '#9c6744', '#6e4630'],
  hair: {black: '#2e2522', brown: '#5b3a29', chestnut: '#7a4a2a', blond: '#e8c36a', grey: '#c9c4bd', white: '#f2efe9', red: '#a8482c'},
  navy: '#2f4f8a', blue: '#4a78c2', sky: '#9fd4ea', red: '#d9443a', orange: '#ee7b35', yellow: '#f4c430',
  green: '#6aa84f', teal: '#3f8f8a', white: '#f7f4ee', cream: '#f3e6cc', grey: '#8a8f99', brown: '#7a5236',
  khaki: '#b9a46a', black: '#2b2b30', pink: '#f29bb0', purple: '#7e5aa8',
};

// darken (k<1) / lighten (k>1) a hex colour
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 1 ? c + (255 - c) * (k - 1) : c * k)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};
