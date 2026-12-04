// 把 src/lib/theme.js 原封不動輸出成 /theme-lib.js，給後台「品牌色」即時預覽使用。
// 前台與後台共用同一份配色表與對比規則，不用手動同步。
import source from '../lib/theme.js?raw';

export function GET() {
  return new Response(source, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
