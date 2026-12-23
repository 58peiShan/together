// 場景背景：以色塊構成，畫面中央留給立繪。
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const path = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const circle = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** 固定的假亂數，畫面每次都一樣 */
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const sky = (id: string, stops: string[]) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>${rect(0, 0, 600, 800, `url(#${id})`)}`;
const stars = (n: number, h: number) => many(n, i => circle(rnd(i) * 600, rnd(i, 2) * h, 1 + rnd(i, 3) * 1.6, '#eef3ff', `opacity="${0.4 + rnd(i, 4) * 0.5}"`));
const sea = (y: number, a: string, b: string) => rect(0, y, 600, 800 - y, a) + many(9, i => rect(rnd(i, 5) * 480, y + 18 + i * 22, 70 + rnd(i, 6) * 130, 3, b, 'rx="1.5" opacity=".6"'));
const interior = (wall: string, floor: string, line: string) => rect(0, 0, 600, 800, wall) + rect(0, 600, 600, 200, floor) + rect(0, 594, 600, 8, line);
const window_ = (x: number, y: number, w: number, h: number, glass: string, frame: string) =>
  rect(x - 8, y - 8, w + 16, h + 16, frame, 'rx="4"') + rect(x, y, w, h, glass) + rect(x + w / 2 - 3, y, 6, h, frame);

/** 天上的月亮，月相跟著天數走 */
const moonAt = (x: number, y: number, r: number, day: number) => day ? `<g transform="translate(${x} ${y}) scale(${r / 12})">${moonShape(day)}</g>` : '';

const SCENES: Record<string, (day: number) => string> = {
  house: () => sky('g-house', ['#9cc6dc', '#d9e6e2', '#f4e3cd']) + sea(430, '#7fb0c4', '#c9e2e8')
    + path('M0 520Q150 480 330 516T600 500V800H0Z', '#8fa88c') + path('M0 600Q220 560 600 610V800H0Z', '#768f78')
    + path('M360 410L460 350L560 410V540H360Z', '#f2ece2') + path('M344 414L460 336L576 414L560 420L460 354L360 420Z', '#b86f5c') + rect(436, 460, 46, 80, '#7c5a4c') + rect(384, 446, 36, 34, '#a9c9d2') + rect(500, 446, 36, 34, '#a9c9d2'),
  living: () => interior('#d9cdbd', '#a98d72', '#8c725a') + window_(180, 130, 240, 250, '#a9cbd6', '#f4eee4') + rect(180, 300, 240, 80, '#7fa9ba')
    + path('M20 500Q20 470 50 470H190Q220 470 220 500V610H20Z', '#9a7f86') + rect(20, 545, 200, 70, '#866c74', 'rx="10"')
    + rect(520, 300, 8, 310, '#6e5848') + path('M486 300L562 300L546 240H502Z', '#f3dca4') + circle(80, 190, 40, '#c7b7a3') + rect(60, 256, 84, 60, '#bda98f'),
  kitchen: () => interior('#cfd8cf', '#9c8f7d', '#7e7364') + rect(0, 170, 600, 14, '#8a765f') + many(9, i => rect(24 + i * 64, 122 + rnd(i) * 14, 30, 48 - rnd(i) * 14, ['#b7695a', '#d9b263', '#6f8f86', '#e9e2d3'][i % 4], 'rx="4"'))
    + many(3, i => rect(148 + i * 150, 0, 4, 220, '#5e5548') + path(`M${116 + i * 150} 262L${184 + i * 150} 262L${166 + i * 150} 216H${134 + i * 150}Z`, '#f1cf86')) + rect(0, 520, 600, 30, '#efe7d8') + rect(0, 550, 600, 90, '#7d6a58'),
  night: day => sky('g-night', ['#1b2a4d', '#3a5180', '#7c8fb4']) + stars(46, 330) + moonAt(446, 262, 40, day) + sea(470, '#31486f', '#a9bbdc') + path('M0 620Q240 580 600 640V800H0Z', '#22314f'),
  garden: () => sky('g-garden', ['#22345a', '#456086', '#7b92a5']) + stars(26, 260) + rect(0, 430, 600, 100, '#4b5a63') + many(14, i => rect(i * 44, 420 + rnd(i) * 8, 40, 60, '#59696f', 'rx="6"'))
    + rect(0, 520, 600, 280, '#3b5447') + many(26, i => path(`M${rnd(i) * 600} ${560 + rnd(i, 2) * 180}q6 -46 14 0Z`, '#567a60')) + many(12, i => circle(rnd(i, 7) * 600, 560 + rnd(i, 8) * 160, 6, ['#e6a9bd', '#f0dba0', '#dfe6f4'][i % 3])),
  roof: day => sky('g-roof', ['#141f3f', '#33477a', '#8480a8']) + stars(60, 420) + moonAt(130, 268, 36, day) + rect(0, 560, 600, 240, '#4a5068') + many(12, i => rect(20 + i * 52, 480, 6, 84, '#656c88')) + rect(0, 476, 600, 8, '#79809c') + rect(440, 380, 110, 130, '#57607d', 'rx="10"') + rect(430, 370, 130, 16, '#6a7391', 'rx="6"'),
  garage: () => interior('#a7a49d', '#77736c', '#5f5b55') + many(5, i => rect(0, 110 + i * 88, 600, 3, '#96928a')) + rect(20, 240, 130, 12, '#6b5d4c') + rect(20, 340, 130, 12, '#6b5d4c')
    + many(3, i => rect(30 + i * 40, 196, 28, 44, ['#b4685a', '#6d8b94', '#cba75d'][i], 'rx="3"')) + many(3, i => rect(30 + i * 38, 306, 32, 34, ['#8f8064', '#7b8f77', '#a87c6a'][i], 'rx="3"')) + rect(296, 0, 6, 120, '#5f5b55') + path('M250 158H348L326 118H272Z', '#f0cf84') + rect(450, 200, 130, 400, '#8d8a83') + many(6, i => rect(450, 260 + i * 60, 130, 4, '#7a766f')),
  beach: () => sky('g-beach', ['#8fb3d4', '#e9c9c2', '#f7dfbc']) + circle(300, 372, 48, '#fff0cc') + sea(400, '#86a9c4', '#fbe9cf') + path('M0 590Q170 556 340 584T600 570V800H0Z', '#e2ceaa') + many(16, i => circle(rnd(i) * 600, 630 + rnd(i, 2) * 150, 3 + rnd(i, 3) * 4, '#c6ae86')),
  rain: () => interior('#a9b2bb', '#7a7672', '#625f5c') + rect(92, 90, 416, 400, '#edf0f2', 'rx="4"') + rect(104, 102, 392, 376, '#6e8597') + path('M104 360Q230 330 496 372V478H104Z', '#5a7081') + many(46, i => rect(110 + rnd(i) * 380, 108 + rnd(i, 2) * 330, 2, 18 + rnd(i, 3) * 26, '#c9d8e2', 'opacity=".7"')) + rect(296, 102, 8, 376, '#edf0f2') + rect(80, 490, 440, 14, '#f5f6f7'),
  laundry: () => interior('#cbd6d8', '#93a0a3', '#7a888b') + many(3, i => rect(40 + i * 180, 330, 160, 262, '#f2f4f3', 'rx="8"') + circle(120 + i * 180, 470, 54, '#8aa3ab') + circle(120 + i * 180, 470, 40, '#647e88') + circle(66 + i * 180, 358, 7, '#d99a76')) + rect(30, 180, 540, 12, '#96a5a8') + many(7, i => rect(50 + i * 74, 146, 54, 34, ['#e6c9bd', '#c4d6c8', '#f0e4c4', '#bccbe0'][i % 4], 'rx="6"')),
  bedroom: day => interior('#5d6388', '#494b66', '#3b3d55') + window_(220, 110, 160, 190, '#2b3a66', '#8d92b4') + moonAt(345, 170, 18, day) + rect(0, 480, 220, 130, '#8086ab', 'rx="12"') + rect(12, 462, 80, 44, '#c5c9de', 'rx="12"') + rect(380, 480, 220, 130, '#7a80a5', 'rx="12"') + rect(508, 462, 80, 44, '#c5c9de', 'rx="12"') + rect(282, 440, 36, 160, '#454862') + path('M262 440H338L324 396H276Z', '#f3d492'),
  field: () => sky('g-field', ['#93bbd6', '#d7e3df', '#f3e6cb']) + path('M0 430Q160 350 330 410T600 380V800H0Z', '#aab4a0') + path('M0 510Q200 440 600 500V800H0Z', '#c9c4ad')
    + many(80, i => { const x = rnd(i) * 600, y = 540 + rnd(i, 2) * 240, h = 70 + rnd(i, 3) * 60; return `<path d="M${x} ${y}q4 ${-h * 0.6} 16 ${-h}" stroke="#a89f82" stroke-width="2.4" fill="none"/>` + path(`M${x + 14} ${y - h + 10}q14 -34 26 -30q-6 24 -26 30Z`, '#f6f1e2'); }),
  studio: () => interior('#cdbfae', '#b98f61', '#8e6b46') + rect(60, 110, 480, 380, '#e8e4dc', 'rx="4"') + rect(72, 122, 456, 356, '#b7c6cb') + path('M72 478L230 122H290L120 478Z', '#cbd8dc') + rect(40, 420, 520, 8, '#7b5c3d') + many(7, i => path(`M${300 + (i - 3) * 60} 602L${300 + (i - 3) * 170} 800h4L${302 + (i - 3) * 60} 602Z`, '#a37b50')),
  radio: () => interior('#3f4a63', '#333c52', '#2a3246') + many(5, r => many(8, c => rect(c * 76 + 6, 40 + r * 76, 64, 64, r % 2 === c % 2 ? '#4c5876' : '#465170', 'rx="4"'))) + rect(196, 120, 208, 130, '#8fa3c4', 'rx="6"') + rect(206, 130, 188, 110, '#25304a') + circle(490, 150, 38, '#e9ecf4') + `<path d="M490 150V122M490 150L488 128" stroke="#25304a" stroke-width="4"/>` + rect(256, 74, 88, 28, '#d95b4e', 'rx="6"') + rect(0, 520, 600, 34, '#8b7a6b') + rect(40, 486, 150, 34, '#232c42', 'rx="6"') + many(6, i => rect(54 + i * 22, 494, 5, 18, '#8fa3c4')),
  shelter: () => interior('#c3cdbf', '#97a08f', '#7d8676') + many(3, i => rect(20 + i * 194, 260, 172, 330, '#8b9a8d', 'rx="6"') + rect(30 + i * 194, 270, 152, 310, '#6d7c70') + many(8, k => rect(36 + i * 194 + k * 19, 270, 4, 310, '#b9c4b6'))) + rect(60, 120, 170, 90, '#efe9d9', 'rx="6"') + many(3, i => circle(100 + i * 44, 165, 13, ['#d59a78', '#8aa8b5', '#e0c06e'][i])) + rect(340, 110, 200, 110, '#a9c9d2', 'rx="4"'),
};

/** 預設對齊底部，讓人物站在地板上；標題畫面對齊頂部，只留星空 */
export const scene = (name: string, day: number, align: 'YMax' | 'YMin' = 'YMax') =>
  `<svg viewBox="0 0 600 800" preserveAspectRatio="xMid${align} slice" aria-hidden="true">${(Object.hasOwn(SCENES, name) ? SCENES[name] : SCENES.living)(day)}</svg>`;

/** 第 1 天細月，第 14 天滿月；半徑 12、圓心在原點 */
function moonShape(day: number): string {
  const f = Math.min(1, Math.max(0.07, day / 14)), rx = (12 * Math.abs(1 - 2 * f)).toFixed(2);
  return `<circle r="12" fill="#33436b"/><path d="M0 -12A12 12 0 0 1 0 12A${rx} 12 0 0 ${f < 0.5 ? 0 : 1} 0 -12Z" fill="#fbeec4"/>`;
}
export const moon = (day: number, size = 28) =>
  `<svg viewBox="-14 -14 28 28" width="${size}" height="${size}" aria-hidden="true">${moonShape(day)}</svg>`;
