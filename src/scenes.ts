// 場景背景：以色塊構成，畫面中央留給立繪。空間配置依 docs/floor-plan.svg。
// 名稱可加時間：living-dusk、kitchen-night、back-rain……
type Time = 'day' | 'dawn' | 'dusk' | 'night' | 'rain' | 'storm';

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const path = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const circle = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** 固定的假亂數，畫面每次都一樣 */
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- 天空與海 ----------
const SKY: Record<Time, string[]> = {
  day: ['#8fc0dc', '#cfe4ea', '#f1ead8'],
  dawn: ['#93aed6', '#f0c5cd', '#fbe6c8'],
  dusk: ['#6a78ad', '#dfa0a6', '#f6cb9f'],
  night: ['#141f3f', '#33477a', '#6f78a5'],
  rain: ['#84929f', '#a3afb8', '#bcc5ca'],
  storm: ['#1a2236', '#2c374f', '#435069'],
};
const SEA: Record<Time, [string, string]> = {
  day: ['#7fb0c4', '#d3e8ec'], dawn: ['#8fadc9', '#fbe3d6'], dusk: ['#7587b0', '#f6cfae'],
  night: ['#2a3d63', '#8fa3cc'], rain: ['#6d7f8d', '#a9b7c0'], storm: ['#222d43', '#4c5b75'],
};
const STONE: Record<Time, string> = { day: '#5d6468', dawn: '#646873', dusk: '#544f5c', night: '#262e42', rain: '#4a5258', storm: '#1a2132' };
const GRASS: Record<Time, string> = { day: '#8fab80', dawn: '#8fa38a', dusk: '#7c8568', night: '#34503f', rain: '#6d8172', storm: '#22332c' };

const gradient = (id: string, stops: string[]) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
const stars = (n: number, x: number, y: number, w: number, h: number) =>
  many(n, i => circle(x + rnd(i) * w, y + rnd(i, 2) * h, 1 + rnd(i, 3) * 1.6, '#eef3ff', `opacity="${0.4 + rnd(i, 4) * 0.5}"`));
const drops = (n: number, x: number, y: number, w: number, h: number) =>
  many(n, i => rect(x + rnd(i) * w, y + rnd(i, 2) * (h - 44), 2, 18 + rnd(i, 3) * 26, '#d5e1e9', 'opacity=".55"'));
/** 天上的月亮，月相跟著天數走 */
const moonAt = (x: number, y: number, r: number, day: number) => day ? `<g transform="translate(${x} ${y}) scale(${r / 12})">${moonShape(day)}</g>` : '';

/** 一塊看得到海的天空：窗景與戶外共用 */
function view(id: string, t: Time, x: number, y: number, w: number, h: number, horizon: number): string {
  const [a, b] = SEA[t], below = y + h - horizon;
  return gradient(id, SKY[t]) + rect(x, y, w, h, `url(#${id})`)
    + (t === 'night' ? stars(Math.round(w * h / 5200), x, y, w, horizon - y) : '')
    + rect(x, horizon, w, below, a)
    + many(7, i => { const len = 40 + rnd(i, 6) * w * .22; return rect(x + rnd(i, 5) * (w - len), horizon + 12 + i * below / 8, len, 3, b, 'rx="1.5" opacity=".55"'); })
    + (t === 'rain' || t === 'storm' ? drops(Math.round(w * h / 5200), x, y, w, h) : '');
}
const outside = (id: string, t: Time, horizon: number) => view(id, t, 0, 0, 600, 800, horizon);
const lowWall = (y: number, t: Time) => rect(0, y + 10, 600, 60, STONE[t]) + many(14, i => rect(i * 44 - 6, y + rnd(i) * 9, 40, 34, STONE[t], 'rx="8"') + rect(i * 44 - 2, y + 8 + rnd(i) * 9, 30, 4, '#ffffff', 'opacity=".12" rx="2"'));
const lawn = (y: number, t: Time) => rect(0, y, 600, 800 - y, GRASS[t]) + many(26, i => path(`M${rnd(i) * 600} ${y + 40 + rnd(i, 2) * (740 - y)}q6 -42 14 0Z`, '#ffffff', 'opacity=".13"'));

// ---------- 室內 ----------
const interior = (wall: string, floor: string, line: string) => rect(0, 0, 600, 800, wall) + rect(0, 600, 600, 200, floor) + rect(0, 594, 600, 8, line);
/** 室內光線；燈光畫在色調之上，晚上才亮 */
const TINT: Partial<Record<Time, [string, number]>> = { dawn: ['#7f8fc0', .16], dusk: ['#d9793f', .2], night: ['#0f1836', .5], rain: ['#33425a', .3], storm: ['#0c1330', .55] };
const isDark = (t: Time) => t === 'night' || t === 'storm';
function light(t: Time, ...lamps: [number, number, number][]): string {
  const tint = TINT[t];
  const shade = tint ? rect(0, 0, 600, 800, tint[0], `opacity="${tint[1]}"`) : '';
  if (!isDark(t) && t !== 'rain') return shade;
  return shade + `<defs><radialGradient id="g-lamp"><stop offset="0" stop-color="#ffe3a3" stop-opacity="${t === 'rain' ? .4 : .62}"/><stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/></radialGradient></defs>`
    + lamps.map(([x, y, r]) => circle(x, y, r, 'url(#g-lamp)')).join('');
}
/** 看得到海的窗戶 */
const seaWindow = (t: Time, x: number, y: number, w: number, h: number, bars: number, frame = '#f4eee4') =>
  rect(x - 10, y - 10, w + 20, h + 20, frame, 'rx="4"') + view('g-window', t, x, y, w, h, y + h * .58)
  + many(bars, i => rect(x + (w / (bars + 1)) * (i + 1) - 3, y, 6, h, frame));
const bed = (x: number, y: number, w: number, sheet: string) =>
  rect(x, y - 34, w, 60, '#8a6f5b', 'rx="8"') + rect(x + 6, y, w - 12, 210, '#f1ece2', 'rx="10"') + rect(x + 16, y + 8, w - 32, 40, '#ffffff', 'rx="12"') + rect(x + 6, y + 62, w - 12, 150, sheet, 'rx="8"');
const lamp = (x: number, y: number) => rect(x - 3, y - 20, 6, 24, '#6e5848') + path(`M${x - 22} ${y - 18}H${x + 22}L${x + 13} ${y - 50}H${x - 13}Z`, '#f6dfa6');

const FLOWERS = ['#e6a9bd', '#f0dba0', '#f3efe6'];

const SCENES: Record<string, [usual: Time, draw: (day: number, t: Time) => string]> = {
  // 屋外
  house: ['day', () => gradient('g-house', ['#9cc6dc', '#d9e6e2', '#f4e3cd']) + rect(0, 0, 600, 800, 'url(#g-house)') + rect(0, 400, 600, 180, '#7fb0c4') + many(6, i => rect(rnd(i, 5) * 480, 414 + i * 14, 70 + rnd(i, 6) * 90, 3, '#d3e8ec', 'rx="1.5" opacity=".7"'))
    + rect(300, 300, 270, 260, '#f4efe6') + rect(286, 288, 298, 16, '#d8cfc0') + rect(330, 250, 56, 44, '#9aa7ad', 'rx="6"') + rect(440, 262, 110, 3, '#7d7468') + many(3, i => rect(450 + i * 34, 265, 24, 26, '#ffffff'))
    + rect(318, 330, 92, 66, '#a9c9d2') + rect(428, 330, 60, 66, '#a9c9d2') + rect(506, 330, 46, 66, '#a9c9d2') + rect(300, 402, 270, 7, '#d8cfc0')
    + rect(372, 430, 60, 130, '#7c5a4c') + rect(322, 440, 38, 54, '#a9c9d2') + rect(452, 430, 100, 130, '#c6bcae') + many(5, i => rect(452, 448 + i * 22, 100, 3, '#aca192'))
    + many(8, i => rect(i * 40 - 8, 526 + rnd(i) * 8, 38, 36, '#5d6468', 'rx="8"')) + rect(0, 556, 600, 244, '#c9c1b3') + many(60, i => circle(rnd(i) * 600, 570 + rnd(i, 2) * 220, 3 + rnd(i, 3) * 5, ['#b3aa9b', '#ddd6c9', '#a49b8d'][i % 3]))],
  deck: ['dusk', (day, t) => outside('g-deck', t, 340) + (t === 'night' ? moonAt(446, 262, 34, day) : '') + lowWall(430, t) + rect(0, 490, 600, 70, GRASS[t]) + rect(0, 556, 600, 244, '#a98d6e') + many(7, i => rect(0, 586 + i * 34, 600, 4, '#8a7155'))
    + many(3, i => { const x = 24 + i * 210; return path(`M${x} 540L${x + 70} 540L${x + 96} 640H${x + 22}Z`, ['#e9e2d3', '#c4d0cc', '#e6cfc0'][i]) + `<path d="M${x + 10} 700L${x + 90} 600M${x + 100} 700L${x + 20} 600" stroke="#6b5946" stroke-width="6"/>`; }) + (isDark(t) ? light(t, [300, 810, 330]) : '')],
  garden: ['night', (_, t) => outside('g-garden', t, 330) + lowWall(412, t) + lawn(478, t) + many(12, i => { const x = 380 + rnd(i, 7) * 200, y = 560 + rnd(i, 8) * 130; return rect(x - 1, y, 2, 24, '#58795a') + circle(x, y, 7, FLOWERS[i % 3]); })
    + (isDark(t) ? rect(0, 0, 600, 800, '#0f1836', 'opacity=".28"') + light('night', [100, 810, 260]) : '')],
  beach: ['dusk', (day, t) => outside('g-beach', t, 400) + (t === 'dawn' ? circle(300, 384, 44, '#fff0cc') + rect(0, 400, 600, 60, SEA[t][0]) + many(5, i => rect(236 + rnd(i) * 60, 408 + i * 14, 80, 3, '#fff0cc', 'rx="1.5"')) : '')
    + (t === 'night' ? moonAt(446, 270, 34, day) : '') + path('M0 590Q170 556 340 584T600 570V800H0Z', t === 'dusk' ? '#c9b096' : t === 'night' ? '#6b6f86' : '#e2ceaa') + path('M0 588Q170 554 340 582T600 568', 'none', `stroke="#fbf6ec" stroke-width="7" opacity="${t === 'night' ? .55 : .8}"`) + many(16, i => circle(rnd(i) * 600, 630 + rnd(i, 2) * 150, 3 + rnd(i, 3) * 4, t === 'night' ? '#4d5269' : '#a99072'))],
  back: ['rain', (_, t) => outside('g-back', t, 330) + lowWall(400, t) + lawn(466, t) + rect(0, 0, 600, 96, '#6d5f52') + rect(0, 88, 600, 14, '#55493e') + (t === 'rain' || t === 'storm' ? many(15, i => rect(18 + i * 40, 104, 3, 40 + rnd(i) * 420, '#dfe9ee', 'opacity=".5"')) : '')
    + rect(0, 96, 96, 560, '#e4dccd') + rect(96, 96, 10, 560, '#c9bfae') + rect(0, 650, 600, 150, '#b7ac9b') + rect(0, 646, 600, 10, '#988c7b') + path('M470 700H540L528 730H482Z', '#d98f6c')
    + (isDark(t) ? rect(0, 0, 600, 800, '#0f1836', 'opacity=".34"') + light('night', [130, 210, 260]) : '')],
  balcony: ['dusk', (day, t) => outside('g-balcony', t, 400) + (t === 'night' ? moonAt(140, 268, 32, day) : '') + rect(0, 0, 600, 60, '#d9cfbf') + rect(0, 56, 600, 10, '#b8ad9b') + many(17, i => rect(10 + i * 36, 470, 5, 170, '#eae4d8')) + rect(0, 460, 600, 14, '#f4efe6') + rect(0, 636, 600, 164, '#b9a893') + many(5, i => rect(i * 128, 636, 4, 164, '#a39079'))
    + path('M40 600H100L90 646H50Z', '#c07a5c') + many(5, i => circle(48 + i * 11, 592 - rnd(i) * 26, 12, '#6e9166')) + (isDark(t) ? rect(0, 0, 600, 800, '#0f1836', 'opacity=".3"') + light('night', [520, 560, 220]) : t === 'rain' ? rect(420, 474, 60, 70, '#e6c9bd') + rect(496, 474, 60, 62, '#c4d6c8') : '')],
  roof: ['night', (day, t) => outside('g-roof', t, 452) + (t === 'night' ? moonAt(130, 264, 36, day) : '') + rect(0, 560, 600, 240, t === 'night' ? '#4a5068' : '#b3a394') + many(12, i => rect(20 + i * 52, 480, 6, 84, t === 'night' ? '#656c88' : '#e0d6c8')) + rect(0, 476, 600, 8, t === 'night' ? '#79809c' : '#efe7da')
    + rect(440, 380, 110, 200, t === 'night' ? '#57607d' : '#98a5ab', 'rx="10"') + rect(430, 370, 130, 16, t === 'night' ? '#6a7391' : '#b2bdc1', 'rx="6"') + `<path d="M0 330Q160 372 430 396" stroke="#d9d2c4" stroke-width="3" fill="none"/>` + rect(40, 344, 74, 96, t === 'night' ? '#8790ad' : '#f7f3ea') + rect(128, 362, 66, 84, t === 'night' ? '#7c85a3' : '#ece4d6')],
  pier: ['day', (_, t) => outside('g-pier', t, 360) + path('M210 380H390L560 800H40Z', '#c3bcb0') + path('M210 380H390L394 392H206Z', '#ded8cc') + many(5, i => rect(204 - i * 32, 430 + i * 76, 14 + i * 3, 30 + i * 6, '#6b6f74', 'rx="4"') + rect(384 + i * 30, 430 + i * 76, 14 + i * 3, 30 + i * 6, '#6b6f74', 'rx="4"'))
    + path('M430 440H590L566 492H456Z', '#e9e4da') + path('M430 440H590L584 454H436Z', '#4f7fa8') + rect(490, 392, 52, 48, '#f6f2ea') + rect(500, 402, 32, 20, '#8fb1c0') + rect(478, 344, 4, 96, '#7d6b58') + path('M8 470H120L104 506H22Z', '#d98f6c')],

  // 一樓
  living: ['day', (_, t) => interior('#d9cdbd', '#a98d72', '#8c725a') + seaWindow(t, 60, 84, 480, 470, 3) + rect(60, 470, 480, 26, STONE[t]) + rect(60, 494, 480, 60, GRASS[t]) + many(3, i => rect(60 + (i + 1) * 120 - 3, 84, 6, 470, '#f4eee4'))
    + path('M20 500Q20 470 50 470H190Q220 470 220 500V610H20Z', '#9a7f86') + rect(20, 545, 200, 70, '#866c74', 'rx="10"') + rect(400, 630, 180, 14, '#8c6a4c', 'rx="4"') + rect(414, 644, 10, 50, '#7a5b40') + rect(556, 644, 10, 50, '#7a5b40')
    + rect(550, 300, 8, 310, '#6e5848') + path('M516 300H592L576 240H532Z', '#f3dca4') + light(t, [554, 320, 230])],
  kitchen: ['day', (_, t) => interior('#cfd8cf', '#9c8f7d', '#7e7364') + seaWindow(t, 60, 250, 170, 150, 1) + rect(0, 170, 600, 14, '#8a765f') + many(9, i => rect(24 + i * 64, 122 + rnd(i) * 14, 30, 48 - rnd(i) * 14, ['#b7695a', '#d9b263', '#6f8f86', '#e9e2d3'][i % 4], 'rx="4"'))
    + rect(470, 230, 110, 364, '#e6ddcc') + rect(486, 250, 78, 150, '#a9c4c6') + circle(482, 430, 6, '#8a765f') + many(3, i => rect(148 + i * 150, 0, 4, 220, '#5e5548') + path(`M${116 + i * 150} 262H${184 + i * 150}L${166 + i * 150} 216H${134 + i * 150}Z`, '#f1cf86'))
    + rect(0, 520, 600, 30, '#efe7d8') + rect(0, 550, 600, 90, '#7d6a58') + many(5, i => rect(70 + i * 40, 494, 24, 27, '#f7f3ea', 'rx="4"')) + (t === 'night' ? light(t, [300, 290, 230]) : light(t, [150, 280, 170], [300, 280, 170], [450, 280, 170]))],
  entrance: ['day', (_, t) => interior('#ddd3c4', '#6f747a', '#8d7a67') + rect(214, 150, 172, 446, '#8a6f5b') + rect(236, 176, 128, 230, SKY[t][1]) + many(3, i => rect(236, 230 + i * 58, 128, 5, '#8a6f5b')) + circle(364, 440, 8, '#e0c58a')
    + rect(20, 430, 170, 166, '#a98a6b') + many(2, i => rect(28 + i * 82, 440, 74, 148, '#b99a7a')) + rect(14, 420, 182, 14, '#8a6f5b') + rect(86, 366, 28, 56, '#e8eef0', 'rx="6"') + rect(98, 296, 4, 76, '#6e9166') + circle(100, 292, 15, '#f3efe6') + circle(100, 292, 6, '#e8c56b')
    + many(5, r => many(8, c => rect(c * 82 - (r % 2) * 40, 604 + r * 40, 78, 36, r % 2 === c % 2 ? '#7c8188' : '#747a80', 'rx="3"'))) + rect(410, 560, 190, 40, '#b28f6b') + many(5, i => path(`M${418 + i * 36} 556q0 -18 13 -18t13 18Z`, '#e6dccb')) + rect(440, 200, 120, 160, '#efe7d8') + rect(452, 212, 96, 136, '#b9c9c4') + light(t, [300, 60, 330])],
  laundry: ['day', (_, t) => interior('#cbd6d8', '#93a0a3', '#7a888b') + rect(240, 40, 120, 74, SKY[t][1]) + `<rect x="236" y="36" width="128" height="82" fill="none" stroke="#f2f4f3" stroke-width="8"/>` + many(3, i => rect(40 + i * 180, 330, 160, 262, '#f2f4f3', 'rx="8"') + circle(120 + i * 180, 470, 54, '#8aa3ab') + circle(120 + i * 180, 470, 40, '#647e88') + circle(66 + i * 180, 358, 7, '#d99a76'))
    + rect(30, 210, 540, 12, '#96a5a8') + many(5, i => rect(44 + i * 106, 164, 84, 46, ['#e6c9bd', '#c4d6c8', '#f0e4c4', '#bccbe0', '#d6cbe4'][i], 'rx="6"')) + light(t)],
  storage: ['day', () => interior('#8d8378', '#6d6459', '#5a5248') + [0, 410].map(x => rect(x, 60, 190, 540, '#6b5a49') + many(5, r => rect(x, 60 + r * 108, 190, 10, '#50422f') + many(2, c => rect(x + 10 + c * 88, 84 + r * 108, 82, 40, ['#e8ddcd', '#c9d2d6', '#dcc4b8', '#cfd6c4'][(r + c) % 4], 'rx="14"') + rect(x + 10 + c * 88, 126 + r * 108, 82, 40, ['#d3c7dc', '#efe6d2', '#bfcbd6'][(r * 2 + c) % 3], 'rx="14"')))).join('')
    + rect(297, 0, 6, 110, '#50422f') + circle(300, 122, 16, '#ffe9b5') + many(3, i => rect(196 + i * 12, 664 - i * 44, 216 - i * 24, 50, ['#efe6d6', '#c6d0d8', '#e2cbbd'][i], 'rx="22"')) + light('rain', [300, 130, 300])],
  garage: ['day', () => interior('#a7a49d', '#77736c', '#5f5b55') + many(5, i => rect(0, 110 + i * 88, 600, 3, '#96928a')) + rect(20, 240, 130, 12, '#6b5d4c') + many(3, i => rect(30 + i * 40, 196, 28, 44, ['#b4685a', '#6d8b94', '#cba75d'][i], 'rx="3"')) + rect(296, 0, 6, 120, '#5f5b55') + path('M250 158H348L326 118H272Z', '#f0cf84')
    + rect(440, 170, 150, 420, '#8d8a83') + many(6, i => rect(440, 236 + i * 60, 150, 4, '#7a766f')) + path('M30 560V470H96L124 392H380L412 470H470Q492 470 492 492V560Z', '#7f9a9c') + rect(140, 408, 104, 60, '#cfdcdc', 'rx="4"') + rect(262, 408, 104, 60, '#cfdcdc', 'rx="4"') + rect(24, 548, 474, 26, '#5f7577', 'rx="6"') + many(2, i => circle(120 + i * 280, 584, 40, '#3e3d3b') + circle(120 + i * 280, 584, 18, '#b9b6af'))
    + many(2, i => rect(520 + i * 36, 610, 32, 46, ['#cfc6b4', '#b4685a'][i], 'rx="3"')) + light('rain', [300, 150, 320])],

  // 二樓
  lounge: ['dusk', (day, t) => interior('#dccfbd', '#a78a6d', '#8c725a') + seaWindow(t, 150, 100, 300, 290, 2) + rect(130, 470, 340, 40, '#c9a988', 'rx="8"') + rect(130, 508, 340, 88, '#a98a6b') + many(4, i => rect(150 + i * 80, 432, 62, 44, ['#b9c9c4', '#e2c3b4', '#d9cfe2', '#e9dcb8'][i], 'rx="12"'))
    + rect(490, 330, 100, 266, '#8a6f5b') + many(3, r => rect(498, 344 + r * 82, 84, 70, '#6e5746') + many(6, c => rect(502 + c * 13, 356 + r * 82 + rnd(r * 6 + c) * 12, 10, 58 - rnd(r * 6 + c) * 12, ['#b7695a', '#d9b263', '#6f8f86', '#8f86b0', '#e9e2d3'][(r + c) % 5]))) + lamp(540, 330)
    + (day === 1 ? many(5, i => rect(8 + i * 24, 520 + (i % 2) * 24, 44, 90, ['#5DB57B', '#E88FB0', '#E3B75F', '#5C95DB', '#A585DC'][i], 'rx="8"') + rect(20 + i * 24, 500 + (i % 2) * 24, 20, 22, 'none', 'stroke="#6b5946" stroke-width="4"')) : '') + light(t, [540, 300, 240])],
  room2: ['night', (_, t) => interior('#d5cbbd', '#a3876c', '#8c725a') + seaWindow(t, 220, 110, 160, 290, 1) + path('M176 90H236Q226 260 240 420H176Z', '#b9c4cc') + path('M424 90H364Q374 260 360 420H424Z', '#b9c4cc') + rect(262, 470, 76, 126, '#8a6f5b', 'rx="6"') + rect(270, 510, 60, 4, '#6e5746') + lamp(300, 470)
    + bed(10, 500, 220, '#a9bccb') + bed(370, 500, 220, '#dcb9ae') + light(t, [300, 440, 250])],
  room3: ['night', (_, t) => interior('#d3cdc0', '#a3876c', '#8c725a') + seaWindow(t, 120, 90, 360, 250, 2) + path('M70 74H140Q128 220 146 372H70Z', '#c3c9b8') + path('M530 74H460Q472 220 454 372H530Z', '#c3c9b8') + many(2, i => rect(182 + i * 196, 500, 40, 100, '#8a6f5b', 'rx="5"') + lamp(202 + i * 196, 500))
    + bed(8, 510, 166, '#a9bccb') + bed(218, 510, 164, '#cfc2de') + bed(426, 510, 166, '#dcb9ae') + light(t, [202, 470, 190], [398, 470, 190])],

  // 外出與其他
  night: ['night', day => gradient('g-night', ['#1b2a4d', '#3a5180', '#7c8fb4']) + rect(0, 0, 600, 800, 'url(#g-night)') + stars(46, 0, 0, 600, 330) + moonAt(446, 262, 40, day) + rect(0, 470, 600, 330, '#31486f') + many(9, i => rect(rnd(i, 5) * 480, 488 + i * 22, 70 + rnd(i, 6) * 130, 3, '#a9bbdc', 'rx="1.5" opacity=".6"')) + path('M0 620Q240 580 600 640V800H0Z', '#22314f')],
  field: ['day', () => gradient('g-field', ['#93bbd6', '#d7e3df', '#f3e6cb']) + rect(0, 0, 600, 800, 'url(#g-field)') + path('M0 430Q160 350 330 410T600 380V800H0Z', '#aab4a0') + path('M0 510Q200 440 600 500V800H0Z', '#c9c4ad')
    + many(80, i => { const x = rnd(i) * 600, y = 540 + rnd(i, 2) * 240, h = 70 + rnd(i, 3) * 60; return `<path d="M${x} ${y}q4 ${-h * 0.6} 16 ${-h}" stroke="#a89f82" stroke-width="2.4" fill="none"/>` + path(`M${x + 14} ${y - h + 10}q14 -34 26 -30q-6 24 -26 30Z`, '#f6f1e2'); })],
  studio: ['day', () => interior('#cdbfae', '#b98f61', '#8e6b46') + rect(60, 110, 480, 380, '#e8e4dc', 'rx="4"') + rect(72, 122, 456, 356, '#b7c6cb') + path('M72 478L230 122H290L120 478Z', '#cbd8dc') + rect(40, 420, 520, 8, '#7b5c3d') + many(7, i => path(`M${300 + (i - 3) * 60} 602L${300 + (i - 3) * 170} 800h4L${302 + (i - 3) * 60} 602Z`, '#a37b50'))],
  radio: ['day', () => interior('#3f4a63', '#333c52', '#2a3246') + many(5, r => many(8, c => rect(c * 76 + 6, 40 + r * 76, 64, 64, r % 2 === c % 2 ? '#4c5876' : '#465170', 'rx="4"'))) + rect(196, 120, 208, 130, '#8fa3c4', 'rx="6"') + rect(206, 130, 188, 110, '#25304a') + circle(490, 150, 38, '#e9ecf4') + `<path d="M490 150V122M490 150L488 128" stroke="#25304a" stroke-width="4"/>` + rect(256, 74, 88, 28, '#d95b4e', 'rx="6"') + rect(0, 520, 600, 34, '#8b7a6b') + rect(40, 486, 150, 34, '#232c42', 'rx="6"') + many(6, i => rect(54 + i * 22, 494, 5, 18, '#8fa3c4'))],
  shelter: ['day', () => interior('#c3cdbf', '#97a08f', '#7d8676') + many(3, i => rect(20 + i * 194, 260, 172, 330, '#8b9a8d', 'rx="6"') + rect(30 + i * 194, 270, 152, 310, '#6d7c70') + many(8, k => rect(36 + i * 194 + k * 19, 270, 4, 310, '#b9c4b6'))) + rect(60, 120, 170, 90, '#efe9d9', 'rx="6"') + many(3, i => circle(100 + i * 44, 165, 13, ['#d59a78', '#8aa8b5', '#e0c06e'][i])) + rect(340, 110, 200, 110, '#a9c9d2', 'rx="4"')],
};

/** 木箱裡的一排花 */
const blooms = (x: number, y: number, n: number, gap: number, k: number) =>
  many(n, i => rect(x + i * gap - 1.5, y, 3, 34, '#58795a') + circle(x + i * gap, y - 4 + rnd(i, k) * 8, 13, FLOWERS[(i + k) % 3]) + circle(x + i * gap, y - 4 + rnd(i, k) * 8, 4, '#e8c56b'));
const awning = (x: number, y: number, w: number, a: string) => {
  const n = Math.round(w / 34), step = w / n;
  return many(n, i => path(`M${x + i * step} ${y}h${step}v52a${step / 2} 14 0 0 1 ${-step} 0Z`, i % 2 ? '#f6f1e6' : a)) + rect(x - 4, y - 8, w + 8, 10, '#8a765f') + rect(x + 6, y, 7, 330, '#8a765f') + rect(x + w - 13, y, 7, 330, '#8a765f');
};

/** 最後一夜的五盞燈籠：點亮與熄滅 */
const lanterns = (day: number, lit: boolean) => view('g-lanterns', 'night', 0, 0, 600, 800, 400) + circle(300, 296, 92, '#fbeec4', 'opacity=".14"') + circle(300, 296, 70, '#fbeec4', 'opacity=".16"') + moonAt(300, 296, 50, day) + path('M262 404H338L390 590H210Z', '#fbeec4', 'opacity=".22"')
    + path('M0 588Q170 552 340 582T600 566V800H0Z', '#5d6280') + path('M0 586Q170 550 340 580T600 564', 'none', 'stroke="#e9eefc" stroke-width="7" opacity=".7"')
    + '<defs><radialGradient id="g-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>'
    + [[96, 640, .95], [200, 606, .72], [300, 592, .56], [400, 600, .72], [504, 634, .95]].map(([x, y, k]) => (lit ? circle(x, y, 110 * k, 'url(#g-glow)') : '') + rect(x - 20 * k, y - 34 * k, 40 * k, 60 * k, lit ? '#ffe6ae' : '#4a4d68', `rx="${8 * k}"`) + rect(x - 23 * k, y - 40 * k, 46 * k, 9 * k, lit ? '#8a5a44' : '#33364e', 'rx="2"') + rect(x - 23 * k, y + 23 * k, 46 * k, 9 * k, lit ? '#8a5a44' : '#33364e', 'rx="2"')).join('');

// 第 5 天以後的外景
Object.assign(SCENES, {
  market: ['day', () => gradient('g-market', ['#93c0da', '#d5e5e4', '#f4e6cf']) + rect(0, 0, 600, 800, 'url(#g-market)') + rect(0, 380, 600, 60, '#7fb0c4') + rect(0, 430, 600, 130, '#a9b79a') + rect(0, 550, 600, 250, '#c8bda9')
    + many(40, i => rect(rnd(i) * 580, 566 + rnd(i, 2) * 220, 34 + rnd(i, 3) * 30, 4, '#b4a893', 'rx="2"'))
    + '<path d="M0 150Q150 214 300 160T600 150" stroke="#8a765f" stroke-width="3" fill="none"/>' + many(12, i => path(`M${14 + i * 50} ${164 + Math.sin(i * .9) * 14}h26l-13 32Z`, ['#d98f6c', '#e3b75f', '#8fae9a', '#c9a3c6'][i % 4]))
    + awning(-30, 268, 220, '#5f8fb0') + awning(410, 268, 230, '#d9836b') + rect(-30, 520, 214, 100, '#9c7d5f') + rect(416, 520, 220, 100, '#9c7d5f') + rect(-30, 508, 220, 16, '#b99a7a') + rect(410, 508, 230, 16, '#b99a7a')
    + many(6, i => circle(20 + i * 28, 496 - (i % 2) * 8, 13, '#e79a4c')) + blooms(440, 474, 5, 32, 2)],
  greenhouse: ['day', () => gradient('g-green', ['#dcebe6', '#eef3df', '#dfe6c9']) + rect(0, 0, 600, 800, 'url(#g-green)') + path('M0 250L300 60L600 250', 'none', 'stroke="#ffffff" stroke-width="12"') + many(7, i => rect(i * 100 - 4, 0, 8, 520, '#ffffff', 'opacity=".75"')) + many(4, i => rect(0, 130 + i * 96, 600, 6, '#ffffff', 'opacity=".6"'))
    + path('M236 520H364L470 800H130Z', '#c9bfa9') + path('M0 430Q90 400 236 520L130 800H0Z', '#6e8f6a') + path('M600 430Q510 400 364 520L470 800H600Z', '#678863')
    + many(34, i => { const left = i % 2 === 0, x = left ? rnd(i) * 190 : 410 + rnd(i) * 190, y = 470 + rnd(i, 2) * 270; return circle(x, y, 24, i % 3 ? '#587b58' : '#7a9b72') + (i % 4 < 2 ? circle(x + 6, y - 4, 13, ['#d9788c', '#f3efe6', '#e6a9bd'][i % 3]) + circle(x + 6, y - 4, 4, '#e8c56b') : ''); })],
  lighthouse: ['day', (_: number, t: Time) => outside('g-light', t, 400) + many(9, i => path(`M${i * 74 - 30} 560l${30 + rnd(i) * 20} ${-54 - rnd(i, 2) * 30} ${44 + rnd(i, 3) * 20} ${84 + rnd(i, 2) * 30}Z`, i % 2 ? '#3d4348' : '#4c5358')) + path('M0 548Q220 506 600 540V800H0Z', '#93ab7d') + many(26, i => path(`M${rnd(i) * 600} ${600 + rnd(i, 2) * 180}q6 -42 14 0Z`, '#ffffff', 'opacity=".16"'))
    + '<g transform="translate(158 181) scale(.67)">' + path('M440 176H520L540 548H420Z', '#f7f3ea') + path('M480 176H520L540 548H480Z', '#dfd8ca') + rect(424, 160, 112, 18, '#b9b0a0', 'rx="4"') + rect(446, 104, 68, 58, '#a9c9d2') + many(3, i => rect(446 + i * 31, 104, 6, 58, '#f7f3ea')) + path('M436 106Q480 52 524 106Z', '#d9705c') + rect(466, 476, 32, 70, '#7c5a4c', 'rx="16"') + '</g>'
    + rect(20, 470, 290, 6, '#a98a6b') + many(5, i => rect(28 + i * 66, 456, 8, 110, '#8a6f5b')) + many(9, i => rect(36 + i * 30, 482 + (i % 3) * 9, 20, 26, ['#e9dcb8', '#d9b98a', '#c9a27c'][i % 3], 'rx="2"'))],
  inn: ['night', (day: number, t: Time) => interior('#cdb894', '#b48f62', '#8a6a48') + many(9, i => rect(i * 68, 0, 3, 596, '#b89f79')) + seaWindow('night', 60, 120, 190, 190, 1, '#8a6a48') + moonAt(196, 170, 17, day) + circle(104, 292, 30, '#33553f') + circle(144, 300, 24, '#2b4836') + many(4, i => circle(92 + i * 17, 282 + (i % 2) * 14, 6, '#e79a4c'))
    + rect(330, 60, 270, 536, '#a98458') + many(6, i => rect(330 + i * 45, 60, 4, 536, '#8a6a48')) + rect(330, 60, 270, 12, '#8a6a48') + rect(330, 330, 270, 6, '#97744c') + many(3, i => rect(24, 560 - i * 34, 210, 34, ['#c4776a', '#e9dcc0', '#7f94a8'][i], 'rx="14"')) + rect(270, 520, 40, 76, '#7a5b40', 'rx="4"') + lamp(290, 518) + light(t, [290, 490, 260])],
  lanterns: ['night', (day: number) => lanterns(day, true)],
  unlit: ['night', (day: number) => lanterns(day, false)],
  arcade: ['night', () => interior('#4a3a63', '#3a2f52', '#6b4f86') + many(3, i => rect(0, 70 + i * 26, 600, 7, ['#f08fc0', '#f3c4dd', '#8fd0e6'][i], 'rx="3"')) + many(26, i => circle(rnd(i) * 600, 622 + rnd(i, 2) * 170, 3 + rnd(i, 3) * 4, ['#f0dba0', '#8fd0e6', '#f08fc0'][i % 3]))
    + rect(20, 210, 180, 230, '#2a2140', 'rx="12"') + rect(34, 226, 152, 130, '#7fd0e0', 'rx="6"') + many(4, i => path(`M${52 + i * 32} 326l12 -20 12 20Z`, ['#f08fc0', '#f0dba0', '#ffffff', '#c9a3ec'][i])) + rect(44, 376, 132, 14, '#f08fc0', 'rx="7"') + rect(6, 440, 206, 160, '#352a50', 'rx="8"') + many(4, i => rect(26 + i * 44, 570, 36, 22, ['#f08fc0', '#8fd0e6', '#f0dba0', '#c9a3ec'][i], 'rx="4"'))
    + rect(410, 190, 170, 410, '#d9708f', 'rx="12"') + rect(424, 230, 142, 210, '#cfeaf2', 'rx="6"') + rect(492, 230, 5, 74, '#6b5946') + path('M478 304h34l8 26h-10l-6 -14h-18l-6 14h-10Z', '#8a8f98') + many(7, i => circle(442 + i * 18, 420 - (i % 2) * 16, 17, ['#f0dba0', '#e6a9bd', '#bccbe0'][i % 3])) + rect(440, 470, 60, 14, '#ffffff', 'rx="7"') + rect(520, 500, 44, 60, '#8f3f5c', 'rx="4"') + light('rain', [110, 300, 240], [495, 330, 220])],
  airport: ['day', () => interior('#d9e0e4', '#b6bec6', '#9aa4ad') + view('g-air', 'day', 40, 120, 520, 340, 400) + rect(40, 400, 520, 60, '#a8adb0') + many(6, i => rect(60 + i * 90, 428, 46, 5, '#f4f1e6')) + path('M96 350Q110 312 170 312H420Q470 314 486 340Q470 366 420 368H170Q120 368 96 350Z', '#ffffff') + path('M112 326L84 262H122L168 314Z', '#8e6cc9') + path('M250 352L180 414H232L340 356Z', '#dfe5ea') + many(9, i => rect(190 + i * 26, 328, 12, 12, '#7fa3b8', 'rx="4"'))
    + many(5, i => rect(40 + i * 130 - 4, 120, 8, 340, '#f4f6f7')) + rect(30, 110, 540, 12, '#f4f6f7') + rect(30, 456, 540, 14, '#f4f6f7') + rect(190, 26, 220, 64, '#2c3a55', 'rx="6"') + many(3, i => rect(206, 38 + i * 15, 120 - i * 18, 6, '#f1cf86', 'rx="3"') + rect(350, 38 + i * 15, 44, 6, '#8fd0a6', 'rx="3"'))
    + many(3, i => rect(16 + i * 58, 520, 50, 50, '#5a6c86', 'rx="8"') + rect(16 + i * 58, 570, 50, 14, '#46566e', 'rx="4"')) + rect(16, 584, 168, 6, '#7a8794') + many(3, i => rect(416 + i * 58, 520, 50, 50, '#5a6c86', 'rx="8"') + rect(416 + i * 58, 570, 50, 14, '#46566e', 'rx="4"')) + rect(416, 584, 168, 6, '#7a8794')],
  shop: ['dawn', () => interior('#e6ded0', '#a89a87', '#8a765f') + rect(180, 90, 240, 420, '#cfe0e2') + path('M180 400H420V510H180Z', '#c9c1b3') + many(5, i => rect(180, 90 + i * 22, 240, 18, i % 2 ? '#b9b3a8' : '#aaa499')) + rect(168, 78, 264, 14, '#6e5848') + rect(168, 90, 12, 506, '#8a765f') + rect(420, 90, 12, 506, '#8a765f')
    + [0, 440].map((x, side) => many(3, r => blooms(x + 22, 166 + r * 130, 5, 29, r + side) + many(3, i => path(`M${x + 8 + i * 50} ${196 + r * 130}h42l-6 46h-30Z`, ['#b9c4cc', '#c07a5c', '#8fa39a'][(i + r) % 3])) + rect(x, 242 + r * 130, 160, 10, '#8a6f5b'))).join('')
    + rect(196, 250, 90, 60, '#f3efe6', 'rx="8"') + many(3, i => circle(220 + i * 20, 280, 6, FLOWERS[i])) + rect(0, 560, 170, 76, '#a98a6b') + rect(0, 550, 180, 14, '#c9a988') + rect(430, 560, 170, 76, '#a98a6b') + rect(420, 550, 180, 14, '#c9a988')],
  theater: ['night', () => rect(0, 0, 600, 800, '#1c1a2c') + rect(90, 60, 420, 480, '#2a2742') + path('M300 0L120 600H480Z', '#fff3cf', 'opacity=".2"') + path('M300 0L190 600H410Z', '#fff3cf', 'opacity=".22"')
    + many(4, i => path(`M${i * 34 - 8} 0h40q8 280 -4 560h-34Z`, i % 2 ? '#8f3442' : '#a8414f') + path(`M${608 - i * 34} 0h-40q-8 280 4 560h34Z`, i % 2 ? '#8f3442' : '#a8414f')) + many(9, i => path(`M${i * 70 - 14} 0h72q-4 74 -36 78t-36 -78Z`, i % 2 ? '#9c3a48' : '#b34a58'))
    + rect(0, 540, 600, 110, '#8a6246') + many(6, i => rect(0, 556 + i * 16, 600, 2, '#744f37')) + `<ellipse cx="300" cy="590" rx="160" ry="34" fill="#fff3cf" opacity=".5"/>` + rect(0, 646, 600, 154, '#14121f') + many(2, r => many(9, i => rect(i * 72 - 20 + r * 34, 680 + r * 56, 60, 70, r ? '#3b2430' : '#4a2c39', 'rx="16"')))],
  set: ['night', () => gradient('g-set', ['#1a2442', '#3b4a72', '#8a90b0']) + rect(0, 0, 600, 800, 'url(#g-set)') + many(7, i => rect(i * 92 - 20, 330 - rnd(i, 4) * 120, 78, 300, i % 2 ? '#2c3756' : '#34406180')) + many(20, i => rect(rnd(i) * 580, 260 + rnd(i, 2) * 180, 9, 12, '#f6dfa6', 'opacity=".75"'))
    + rect(330, 280, 270, 330, '#59617c') + path('M316 282L465 214L614 282V296H316Z', '#e6ebf5') + rect(400, 400, 130, 210, '#3a4260') + rect(412, 412, 106, 198, '#f6d99a', 'opacity=".85"') + rect(424, 320, 84, 46, '#e9eef8', 'rx="4"') + many(3, i => rect(434, 330 + i * 10, 64 - i * 16, 4, '#59617c'))
    + rect(0, 600, 600, 200, '#dfe6f3') + path('M0 604Q160 580 320 602T600 592V640H0Z', '#f1f5fc') + rect(94, 330, 7, 290, '#2a2f42') + path('M97 540L50 628M97 540L144 628', 'none', 'stroke="#2a2f42" stroke-width="7"') + path('M66 280L150 300L138 356L54 336Z', '#2a2f42') + path('M150 300L320 330L300 520L138 356Z', '#ffe9b5', 'opacity=".28"')
    + many(60, i => circle(rnd(i) * 600, rnd(i, 2) * 780, 2 + rnd(i, 3) * 3.4, '#ffffff', `opacity="${.5 + rnd(i, 4) * .45}"`))],
} satisfies typeof SCENES);

const isTime = (value: string | undefined): value is Time => !!value && Object.hasOwn(SKY, value);

/** 預設對齊底部，讓人物站在地板上；標題畫面對齊頂部，只留星空 */
export function scene(name: string, day: number, align: 'YMax' | 'YMin' = 'YMax'): string {
  const [base, time] = name.split('-');
  const [usual, draw] = Object.hasOwn(SCENES, base) ? SCENES[base] : SCENES.living;
  return `<svg viewBox="0 0 600 800" preserveAspectRatio="xMid${align} slice" aria-hidden="true">${draw(day, isTime(time) ? time : usual)}</svg>`;
}

/** 第 1 天細月，第 14 天滿月；半徑 12、圓心在原點 */
function moonShape(day: number): string {
  const f = Math.min(1, Math.max(0.07, day / 14)), rx = (12 * Math.abs(1 - 2 * f)).toFixed(2);
  return `<circle r="12" fill="#33436b"/><path d="M0 -12A12 12 0 0 1 0 12A${rx} 12 0 0 ${f < 0.5 ? 0 : 1} 0 -12Z" fill="#fbeec4"/>`;
}
export const moon = (day: number, size = 28) =>
  `<svg viewBox="-14 -14 28 28" width="${size}" height="${size}" aria-hidden="true">${moonShape(day)}</svg>`;
