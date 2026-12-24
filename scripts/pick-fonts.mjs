// 把標題字型裁到只剩用到的字，內嵌成 public/fonts.css。
// 新增會用到標題字型的文字（人名、頁面標題）後，重新執行：npm run fonts
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';

const root = path.resolve(import.meta.dirname, '..');
const from = path.join(root, 'node_modules/@fontsource/noto-serif-tc');

const text = '第十四夜天0123456789 妳是誰？平面圖目前的關係對話回顧選單的月亮製作人我'
  + '裴柱現康琪孫完秀英朴秀英琳金琳'
  + '一二三五六七八九'
  + '智友經紀人隨身聽工讀生'
  + '滿月牽手她走向別人錯過修羅場一個人的月亮';
const codes = [...new Set(text)].map(c => c.codePointAt(0));

const inRange = (code, range) => range.split(',').some(part => {
  const [a, b = a] = part.trim().replace('U+', '').split('-').map(x => parseInt(x, 16));
  return code >= a && code <= b;
});

const css = fs.readFileSync(path.join(from, '700.css'), 'utf8');
const faces = [...css.matchAll(/@font-face \{[^}]+\}/g)].map(m => {
  const file = m[0].match(/files\/([\w-]+\.woff2)/)[1];
  return { file, range: m[0].match(/unicode-range:\s*([^;]+);/)?.[1] ?? '' };
}).filter(f => f.range);

const picked = [], left = new Set(codes);
for (const face of faces) {
  const hit = [...left].filter(c => inRange(c, face.range));
  if (!hit.length) continue;
  picked.push({ ...face, codes: hit });
  hit.forEach(c => left.delete(c));
}
if (left.size) console.warn('字型沒有這些字：' + String.fromCodePoint(...left));

const rules = [];
for (const f of picked) {
  const font = await subsetFont(fs.readFileSync(path.join(from, 'files', f.file)), String.fromCodePoint(...f.codes), { targetFormat: 'woff2' });
  const range = f.codes.map(c => 'U+' + c.toString(16)).join(',');
  rules.push(`@font-face{font-family:'Noto Serif TC';font-weight:700;font-display:swap;src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2');unicode-range:${range}}`);
}
const out = '/* 由 scripts/pick-fonts.mjs 產生，請勿手改。Noto Serif TC，授權 SIL OFL 1.1 */\n' + rules.join('\n') + '\n';
fs.writeFileSync(path.join(root, 'public/fonts.css'), out);
console.log(`${codes.length} 個字，${picked.length} 段，共 ${(out.length / 1024).toFixed(0)} KB`);
