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
  deck: ['dusk', (day, t) => outside('g-deck', t, 340) + (t === 'night' ? moonAt(446, 200, 34, day) : '') + lowWall(430, t) + rect(0, 490, 600, 70, GRASS[t]) + rect(0, 556, 600, 244, '#a98d6e') + many(7, i => rect(0, 586 + i * 34, 600, 4, '#8a7155'))
    + many(3, i => { const x = 24 + i * 210; return path(`M${x} 540L${x + 70} 540L${x + 96} 640H${x + 22}Z`, ['#e9e2d3', '#c4d0cc', '#e6cfc0'][i]) + `<path d="M${x + 10} 700L${x + 90} 600M${x + 100} 700L${x + 20} 600" stroke="#6b5946" stroke-width="6"/>`; }) + (isDark(t) ? light(t, [300, 810, 330]) : '')],
  garden: ['night', (_, t) => outside('g-garden', t, 330) + lowWall(412, t) + lawn(478, t) + many(12, i => { const x = 380 + rnd(i, 7) * 200, y = 560 + rnd(i, 8) * 130; return rect(x - 1, y, 2, 24, '#58795a') + circle(x, y, 7, FLOWERS[i % 3]); })
    + (isDark(t) ? rect(0, 0, 600, 800, '#0f1836', 'opacity=".28"') + light('night', [100, 810, 260]) : '')],
  beach: ['dusk', (_, t) => outside('g-beach', t, 400) + (t === 'dawn' ? circle(300, 384, 44, '#fff0cc') + rect(0, 400, 600, 60, SEA[t][0]) + many(5, i => rect(236 + rnd(i) * 60, 408 + i * 14, 80, 3, '#fff0cc', 'rx="1.5"')) : '')
    + path('M0 590Q170 556 340 584T600 570V800H0Z', t === 'dusk' ? '#c9b096' : '#e2ceaa') + path('M0 588Q170 554 340 582T600 568', 'none', 'stroke="#fbf6ec" stroke-width="7" opacity=".8"') + many(16, i => circle(rnd(i) * 600, 630 + rnd(i, 2) * 150, 3 + rnd(i, 3) * 4, '#a99072'))],
  back: ['rain', (_, t) => outside('g-back', t, 330) + lowWall(400, t) + lawn(466, t) + rect(0, 0, 600, 96, '#6d5f52') + rect(0, 88, 600, 14, '#55493e') + many(15, i => rect(18 + i * 40, 104, 3, 40 + rnd(i) * 420, '#dfe9ee', 'opacity=".5"'))
    + rect(0, 96, 96, 560, '#e4dccd') + rect(96, 96, 10, 560, '#c9bfae') + rect(0, 650, 600, 150, '#b7ac9b') + rect(0, 646, 600, 10, '#988c7b') + path('M470 700H540L528 730H482Z', '#d98f6c')],
  balcony: ['dusk', (day, t) => outside('g-balcony', t, 400) + (t === 'night' ? moonAt(140, 220, 32, day) : '') + rect(0, 0, 600, 60, '#d9cfbf') + rect(0, 56, 600, 10, '#b8ad9b') + many(17, i => rect(10 + i * 36, 470, 5, 170, '#eae4d8')) + rect(0, 460, 600, 14, '#f4efe6') + rect(0, 636, 600, 164, '#b9a893') + many(5, i => rect(i * 128, 636, 4, 164, '#a39079'))
    + path('M40 600H100L90 646H50Z', '#c07a5c') + many(5, i => circle(48 + i * 11, 592 - rnd(i) * 26, 12, '#6e9166')) + (isDark(t) ? rect(0, 0, 600, 800, '#0f1836', 'opacity=".3"') + light('night', [520, 560, 220]) : t === 'rain' ? rect(420, 474, 60, 70, '#e6c9bd') + rect(496, 474, 60, 62, '#c4d6c8') : '')],
  roof: ['night', (day, t) => outside('g-roof', t, 452) + (t === 'night' ? moonAt(130, 230, 36, day) : '') + rect(0, 560, 600, 240, t === 'night' ? '#4a5068' : '#b3a394') + many(12, i => rect(20 + i * 52, 480, 6, 84, t === 'night' ? '#656c88' : '#e0d6c8')) + rect(0, 476, 600, 8, t === 'night' ? '#79809c' : '#efe7da')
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
