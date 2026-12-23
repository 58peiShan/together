// 自動跑大量玩法：檢查能否走到結尾、標籤與角色名稱是否正確、數值是否在合理範圍。
import { Story } from 'inkjs';
import { compileStory } from './compile-ink.mjs';

// 用法：node scripts/simulate.mjs [扮演者|all] [隨機次數] [每位專攻次數]
const [, , who = 'all', runsArg = '300', focusArg = '80'] = process.argv;
const POVS = who === 'all' ? ['suyoung', 'lin'] : [who];
const RUNS = Number(runsArg), FOCUS = Number(focusArg);
const NAMES = { hyun: '裴現', kangki: '康琪', wan: '孫完', suyoung: '秀英', lin: '琳' };
const SPEAKERS = new Set([...Object.values(NAMES), '我', '製作人']);
const POSES = new Set(['normal', 'happy', 'shy', 'hurt']);
const BGS = new Set(['house', 'living', 'kitchen', 'entrance', 'laundry', 'storage', 'garage', 'back', 'deck', 'garden', 'beach', 'room2', 'room3', 'lounge', 'balcony', 'roof', 'night', 'field', 'studio', 'radio', 'pier', 'shelter']);
const TIMES = new Set(['dawn', 'dusk', 'night', 'rain', 'storm']);
const PLACES = new Set(['living', 'kitchen', 'entrance', 'laundry', 'storage', 'garage', 'back', 'deck', 'garden', 'beach', 'room3', 'lounge', 'room2', 'balcony', 'roof']);

const { json, warnings } = compileStory();
const problems = new Set();
if (warnings) problems.add('編譯警告：\n' + warnings);

function checkTag(tag, line) {
  const [key, value = ''] = tag.split(':').map(s => s.trim());
  if (POSES.has(key) || ['clear', 'group', 'phone', 'end'].includes(key)) return;
  if (key === 'bg') {
    const [base, time] = value.split('-');
    if (BGS.has(base) && (!time || TIMES.has(time))) return;
  }
  if (['day', 'phase'].includes(key) && value) return;
  if (key === 'show') {
    const [id, pose = 'normal'] = value.split(' ');
    if (NAMES[id] && POSES.has(pose)) return;
  }
  problems.add(`標籤錯誤「${tag}」：${line}`);
}

const story = new Story(json);
story.onError = message => problems.add(message);

/** 位置必須是已知地點或外出；分房後固定兩人一間、三人一間 */
function checkPlaces(line) {
  const v = story.variablesState, ids = Object.keys(NAMES);
  for (const id of ids) {
    const at = v['loc_' + id];
    if (at !== 'out' && !PLACES.has(at)) problems.add(`位置錯誤：${NAMES[id]}在「${at}」：${line}`);
  }
  const rooms = ids.map(id => v['room_' + id]).sort().join();
  if (rooms !== ',,,,' && rooms !== 'room2,room2,room3,room3,room3') problems.add(`分房錯誤：${rooms}`);
}

function play(pov, pick) {
  story.ResetState();
  story.ChoosePathString(`${pov}_d1`);
  let steps = 0, chars = 0, ended = false;
  while (true) {
    while (story.canContinue) {
      const line = story.Continue().trim();
      if (++steps > 2000) throw new Error('無法結束：' + line);
      for (const tag of story.currentTags) { checkTag(tag, line); if (tag === 'end') ended = true; }
      chars += line.length;
      if (line.length > 90) problems.add(`過長（${line.length}）：${line}`);
      checkPlaces(line);
      const speaker = line.match(/^([^「：]{1,6})：「/)?.[1];
      if (speaker && !SPEAKERS.has(speaker) && !/^我|字$/.test(speaker)) problems.add(`未知說話者：${line}`);
      if (speaker === NAMES[pov]) problems.add(`扮演者應寫「我」：${line}`);
    }
    const choices = story.currentChoices;
    if (!choices.length) break;
    for (const c of choices) for (const t of c.tags ?? []) if (!NAMES[t.replace('who:', '')] && !PLACES.has(t.replace('go:', ''))) problems.add('選項標籤錯誤：' + t);
    // 每次探索都要找得到其他四個人
    const goes = choices.flatMap(c => c.tags ?? []).filter(t => t.startsWith('go:')).map(t => t.slice(3));
    if (goes.length) {
      if (goes.length !== choices.length) problems.add('探索選項混入了其他選項');
      for (const id in NAMES) if (id !== pov && !goes.includes(story.variablesState['loc_' + id])) problems.add(`${pov} 第 ${story.variablesState.day} 天探索找不到${NAMES[id]}（${story.variablesState['loc_' + id]}）`);
    }
    story.ChooseChoiceIndex(pick(choices, story.variablesState));
  }
  if (!ended) problems.add(`${pov} 沒有走到結尾`);
  const v = story.variablesState;
  const stats = Object.fromEntries(Object.keys(NAMES).filter(i => i !== pov).map(i => [i, { h: v['h_' + i], t: v['t_' + i], o: v['o_' + i] }]));
  return { stats, chars, flirt: v.flirt };
}

const random = choices => Math.floor(Math.random() * choices.length);
// 專攻：有指名選項時選她，探索時直接去找她，其餘隨機
const focus = id => (choices, state) => {
  const i = choices.findIndex(c => c.tags?.includes('who:' + id) || c.tags?.includes('go:' + state['loc_' + id]));
  return i >= 0 ? i : random(choices);
};
const avg = list => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);

for (const pov of POVS) {
  const runs = Array.from({ length: RUNS }, () => play(pov, random));
  console.log(`\n${NAMES[pov]}線：隨機 ${RUNS} 次，單次約 ${avg(runs.map(r => r.chars))} 字，曖昧度平均 ${avg(runs.map(r => r.flirt))}`);
  for (const id of Object.keys(NAMES).filter(i => i !== pov)) {
    const f = Array.from({ length: FOCUS }, () => play(pov, focus(id)).stats[id]);
    const h = f.map(s => s.h);
    console.log(`  專攻${NAMES[id]}：心動 平均 ${avg(h)}（${Math.min(...h)}–${Math.max(...h)}）、信任 ${avg(f.map(s => s.t))}、對他人 ${avg(f.map(s => s.o))}`
      + `｜隨機玩：心動 ${avg(runs.map(r => r.stats[id].h))}、對他人 ${avg(runs.map(r => r.stats[id].o))}`);
  }
}
if (problems.size) {
  console.error('\n發現問題：\n' + [...problems].join('\n'));
  process.exit(1);
}
console.log('\n全部通過。');
