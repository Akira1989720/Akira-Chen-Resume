/* 品牌色：後台「品牌色」(src/data/theme.json) → CSS 變數
   - preset：12 組現成配色之一
   - primary / secondary / paper：選填，填了就覆蓋 preset 的對應顏色
   - 色塊上的字自動選黑或白（取對比較高者）
   - 主色在紙上對比不足 3:1 時，印章字、路線圖等「主色當線條或文字」的地方改用墨色 */

export const INK = '#161514';

export const PRESETS = {
  '廟埕':     { primary: '#C8371D', secondary: '#E9B949', paper: '#F3EEE2' },
  '媽祖繞境': { primary: '#B3202A', secondary: '#F0C24B', paper: '#F3EEE2' },
  '藍染布':   { primary: '#1E4D8C', secondary: '#9CCBEA', paper: '#F3EEE2' },
  '海港':     { primary: '#17365D', secondary: '#F4A28C', paper: '#EEF1EE' },
  '稻田':     { primary: '#3E7B3A', secondary: '#E9B949', paper: '#F2EFE3' },
  '茶園':     { primary: '#4F6B2E', secondary: '#B5CF78', paper: '#F2EFE3' },
  '古厝':     { primary: '#A23E2A', secondary: '#A8BFD0', paper: '#F3EEE2' },
  '鐵道便當': { primary: '#D9622B', secondary: '#A9D8C8', paper: '#F7F5F0' },
  '柿子季':   { primary: '#E07A2E', secondary: '#C9D6DF', paper: '#F7F5F0' },
  '夜市':     { primary: '#5B2A6E', secondary: '#F2A7B5', paper: '#F7F5F0' },
  '鳳梨田':   { primary: '#161514', secondary: '#F2C230', paper: '#F3EEE2' },
  '延續現行': { primary: '#1F4A46', secondary: '#C9A961', paper: '#F4F2EC' },
};
export const DEFAULT_PRESET = '廟埕';

const HEX = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i;
function norm(hex) {
  if (typeof hex !== 'string' || !HEX.test(hex.trim())) return null;
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return '#' + h.toUpperCase();
}
function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const onColor = (bg) => (contrast('#FFFFFF', bg) >= contrast(INK, bg) ? '#FFFFFF' : INK);

/* 紙色與白色 55:45 混合，做卡片底色 */
function mixWhite(hex, w = 0.45) {
  const n = [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16));
  return '#' + n.map((v) => Math.round(v + (255 - v) * w).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function resolveTheme(t = {}) {
  const base = PRESETS[t.preset] || PRESETS[DEFAULT_PRESET];
  const p = norm(t.primary) || base.primary;
  const s = norm(t.secondary) || base.secondary;
  let g = norm(t.paper) || base.paper;
  /* 紙色太深會讓墨色內文讀不清：低於 7:1 時退回預設紙色 */
  if (contrast(INK, g) < 7) g = base.paper;
  const pc = contrast(p, g) >= 3 ? p : INK;
  /* 網點照片的底色：主色太深（接近黑）時照片會整片變黑看不到臉，改用輔色 */
  const duo = lum(p) < 0.04 ? s : p;
  return { p, s, g, card: mixWhite(g), onp: onColor(p), ons: onColor(s), pc, duo };
}

export function themeCss(t) {
  const r = resolveTheme(t);
  // 用 html:root 提高權重：Astro 把全站 CSS 排在這段之後，只寫 :root 會被預設色蓋掉
  return `html:root{--p:${r.p};--s:${r.s};--g:${r.g};--card:${r.card};--onp:${r.onp};--ons:${r.ons};--pc:${r.pc};--duo:${r.duo}}`;
}
