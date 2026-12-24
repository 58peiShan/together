import './style.css';
import { Story } from 'inkjs';
import storyJson from 'virtual:story';
import { CHARACTERS, EXTRAS, IDS, byKey, isId, rename, type Id, type Pose } from './characters';
import { PLACES, closedReason, face, houseMap, names, peopleAt, residents, type Where } from './house';
import { avatar, portrait } from './silhouettes';
import { moon, scene } from './scenes';
import { SLOTS, VERSION, outdated, parse, read, readSettings, write, writeSettings, type Line, type Slot, type Snapshot, type Stage } from './save';

const POSES = ['normal', 'happy', 'shy', 'hurt'];
const LAST_DAY = 14;
const LOG_LIMIT = 300;

const app = document.querySelector<HTMLDivElement>('#app')!;
const settings = readSettings();

let story: Story | null = null;
let pov: Id = 'suyoung';
let line: Line = { who: '', text: '' };
let stage: Stage = { group: false, cast: [], focus: null };
let bg = 'house', day = 1, phase = '', ended = false;
let log: Line[] = [];
let lastAdvance = 0;
let storageWarned = false;

// ---------- 小工具 ----------
function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
/** 只用於程式內建的 SVG，不可傳入存檔或劇本文字 */
function art(className: string, svg: string): HTMLDivElement {
  const node = el('div', className);
  node.innerHTML = svg;
  return node;
}
function button(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}
const num = (name: string) => Number(story?.variablesState[name] ?? 0);
const others = () => IDS.filter(id => id !== pov);
const word = (name: string) => String(story?.variablesState[name] ?? '');
const each = (prefix: string) => Object.fromEntries(IDS.map(id => [id, word(prefix + id)])) as Record<Id, string>;
const where = (): Where => ({ me: pov, at: each('loc_'), room: each('room_'), on: story?.variablesState['map_on'] === true });
/** 探索選項的地點代號；一般選項是空字串 */
const goOf = (choice: { tags?: string[] | null }) => choice.tags?.find(t => t.startsWith('go:'))?.slice(3).trim() ?? '';

function applySettings() {
  document.documentElement.dataset.size = String(settings.size);
}

// ---------- 遊戲狀態 ----------
function newStory(): Story {
  const s = new Story(storyJson);
  s.onError = message => console.error(message);
  return s;
}

function snapshot(): Snapshot {
  return { version: VERSION, pov, ink: story!.state.ToJson(), line, stage, bg, day, phase, ended, log, time: Date.now() };
}

function autosave() {
  if (!write('auto', snapshot()) && !storageWarned) {
    storageWarned = true;
    toast('這個瀏覽器無法自動存檔，離開後進度會消失。');
  }
}

function start(id: Id) {
  pov = id;
  story = newStory();
  story.ChoosePathString(`${id}_d1`);
  log = [];
  stage = { group: false, cast: [], focus: null };
  ended = false;
  showGame();
  advance(true);
}

function load(data: Snapshot): boolean {
  const next = newStory();
  try { next.state.LoadJson(data.ink); } catch { return false; }
  story = next;
  ({ pov, line, stage, bg, day, phase, ended, log } = structuredClone(data));
  // 試玩版停在第四天結束的進度，直接接第五天
  if (ended && day < LAST_DAY) {
    ended = false;
    story.ChoosePathString(`${pov}_d${day + 1}`);
    showGame();
    advance(true);
    return true;
  }
  showGame();
  render();
  return true;
}

function applyTags(tags: string[]): Pose | null {
  let pose: Pose | null = null;
  for (const tag of tags) {
    const at = tag.indexOf(':');
    const name = (at < 0 ? tag : tag.slice(0, at)).trim(), value = at < 0 ? '' : tag.slice(at + 1).trim();
    if (POSES.includes(name)) pose = name as Pose;
    else if (name === 'day') day = Number(value);
    else if (name === 'phase') phase = value;
    else if (name === 'bg') bg = value;
    else if (name === 'clear') stage = { group: false, cast: [], focus: null };
    else if (name === 'group') stage = { group: true, cast: others().map(id => ({ id, pose: 'normal' })), focus: null };
    else if (name === 'end') ended = true;
    else if (name === 'show') {
      const [id, p = 'normal'] = value.split(' ');
      if (isId(id)) stage = { group: false, cast: [{ id, pose: p as Pose }], focus: null };
    }
  }
  return pose;
}

type Stats = Record<string, number>;
const stats = (): Stats => Object.fromEntries(others().flatMap(id => [[`h_${id}`, num(`h_${id}`)], [`t_${id}`, num(`t_${id}`)]]));

function announce(before: Stats) {
  const after = stats();
  for (const id of others()) {
    const dh = after[`h_${id}`] - before[`h_${id}`], dt = after[`t_${id}`] - before[`t_${id}`];
    const name = CHARACTERS[id].name;
    if (settings.numbers) {
      const parts = [dh && `心動 ${dh > 0 ? '+' : ''}${dh}`, dt && `信任 ${dt > 0 ? '+' : ''}${dt}`].filter(Boolean);
      if (parts.length) toast(`${name}　${parts.join('　')}`, id);
    } else if (dh <= -3) toast(`${name}移開了視線`, id);
    else if (dt >= 3) toast(`${name}好像比較放心了`, id);
    else if (dh >= 3) toast(`${name}多看了妳一眼`, id);
  }
}

/** 前進一段；空白行會自動略過 */
function advance(force = false) {
  if (!story) return;
  const now = performance.now();
  if (!force && now - lastAdvance < 140) return;
  lastAdvance = now;
  if (ended && !story.canContinue) { showEnding(); return; }
  if (!story.canContinue) return;

  const before = stats();
  let text = '', tags: string[] = [];
  while (story.canContinue && !text) {
    text = story.Continue()?.trim() ?? '';
    tags = tags.concat(story.currentTags ?? []);
  }
  const pose = applyTags(tags);
  if (text) {
    const spoken = text.match(/^([^「：]{1,4})：(「[\s\S]*)$/);
    const who = spoken?.[1] ?? '';
    const id = byKey(who);
    if (spoken && (id || EXTRAS.includes(who))) {
      line = { who, text: spoken[2] };
      if (id && id !== pov) {
        const present = stage.cast.find(c => c.id === id);
        if (present) { if (pose) present.pose = pose; else if (stage.group) present.pose = 'normal'; }
        else stage = { group: false, cast: [{ id, pose: pose ?? 'normal' }], focus: null };
      }
      stage.focus = id && id !== pov ? id : null;
    } else {
      line = { who: '', text, phone: tags.includes('phone') };
      stage.focus = null;
    }
    log.push(line);
    if (log.length > LOG_LIMIT) log = log.slice(-LOG_LIMIT);
  }
  render();
  announce(before);
  if (/^「叮/.test(text)) ring();
  autosave();
}

function choose(index: number) {
  if (!story) return;
  const choice = story.currentChoices[index];
  if (!choice) return;
  log.push({ who: '選擇', text: choice.text });
  story.ChooseChoiceIndex(index);
  advance(true);
}

// ---------- 遊戲畫面 ----------
const ui = {
  root: el('main', 'game'),
  bar: el('header', 'bar'),
  moon: el('span', 'moon'),
  day: el('strong', 'day'),
  phase: el('span', 'phase'),
  stage: el('div', 'stage'),
  scene: el('div', 'scene'),
  cast: el('div', 'cast'),
  map: el('div', 'map'),
  rings: el('div', 'rings'),
  toasts: el('div', 'toasts'),
  panel: el('section', 'panel'),
  name: el('p', 'speaker'),
  text: el('p', 'text'),
  next: button('繼續', 'next', () => advance()),
  choices: el('div', 'choices'),
};

function buildGame() {
  const when = el('p', 'when');
  when.append(ui.day, ui.phase);
  const tools = el('nav', 'tools');
  tools.setAttribute('aria-label', '遊戲選單');
  tools.append(button('地圖', 'tool', () => openSheet('map')), button('關係', 'tool', () => openSheet('mood')), button('回顧', 'tool', () => openSheet('log')), button('選單', 'tool', () => openSheet('menu')));
  ui.bar.append(ui.moon, when, tools);
  ui.toasts.setAttribute('role', 'status');
  ui.stage.append(ui.scene, ui.cast, ui.map, ui.rings, ui.toasts);
  ui.text.setAttribute('aria-live', 'polite');
  const talk = el('div', 'talk');
  talk.append(ui.name, ui.text, ui.next);
  // 整個對話區與畫面都能點，方便單手操作；按鈕本身已會處理自己的點擊
  const tap = (event: Event) => {
    if ((event.target as Element).closest('button')) return;
    if (getSelection()?.toString()) return;
    advance();
  };
  talk.addEventListener('click', tap);
  ui.stage.addEventListener('click', tap);
  ui.panel.append(talk, ui.choices);
  ui.root.tabIndex = -1;
  ui.root.append(ui.bar, ui.stage, ui.panel);
}

function showGame() {
  app.replaceChildren(ui.root);
  ui.toasts.replaceChildren();
  ui.scene.dataset.name = '';
}

function render() {
  if (!story) return;
  ui.moon.innerHTML = moon(day, 30);
  ui.day.textContent = `第 ${day} 天`;
  ui.phase.textContent = phase;

  const place = `${bg}-${day}`;
  if (ui.scene.dataset.name !== place) {
    ui.scene.dataset.name = place;
    ui.scene.innerHTML = scene(bg, day);
  }
  const signature = stage.cast.map(c => c.id + c.pose).join() + stage.focus + stage.group;
  if (ui.cast.dataset.sig !== signature || !ui.cast.childElementCount) {
    const shown = new Set([...ui.cast.children].map(n => (n as HTMLElement).dataset.id));
    ui.cast.dataset.sig = signature;
    ui.cast.className = `cast ${stage.group ? 'is-group' : 'is-single'}`;
    ui.cast.replaceChildren(...stage.cast.map(({ id, pose }) => {
      const node = art('person', portrait(id, pose));
      node.dataset.id = id;
      if (!shown.has(id)) node.classList.add('enter');
      if (stage.group && stage.focus && stage.focus !== id) node.classList.add('dim');
      return node;
    }));
  }

  const id = byKey(line.who);
  ui.name.textContent = line.who === '我' ? CHARACTERS[pov].name : rename(line.who);
  ui.name.hidden = !line.who;
  ui.name.style.setProperty('--who', id ? CHARACTERS[id].color : line.who === '我' ? CHARACTERS[pov].color : '#aeb9d6');
  ui.text.textContent = rename(line.text);
  ui.text.className = `text${line.who ? '' : ' narration'}${line.phone ? ' phone' : ''}`;
  ui.text.getAnimations().forEach(a => a.cancel());
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ui.text.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });

  renderChoices();
  ui.panel.scrollTop = 0;
}

/** 劇本裡扣分的選項多半寫在最後，畫面上打散順序；同一題每次順序相同。指名的選項維持原順序 */
function mixed(choices: { text: string; tags?: string[] | null }[]): number[] {
  const order = choices.map((_, i) => i);
  if (choices.some(c => c.tags?.length)) return order;
  let seed = 7;
  for (const char of choices.map(c => c.text).join('')) seed = (seed * 31 + char.codePointAt(0)!) % 1000003;
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 7919 + 13) % 1000003;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function renderChoices() {
  const choices = story!.canContinue ? [] : story!.currentChoices;
  ui.next.hidden = choices.length > 0;
  ui.root.classList.toggle('choosing', choices.length > 0);
  const exploring = choices.some(goOf);
  ui.root.classList.toggle('exploring', exploring);
  ui.map.hidden = !exploring;
  if (exploring) { renderExplore(); return; }
  ui.map.replaceChildren();
  const nodes = mixed(choices).map(i => {
    const choice = choices[i];
    const node = button('', 'choice', () => choose(i));
    const who = choice.tags?.find(t => t.startsWith('who:'))?.slice(4).trim() ?? '';
    if (isId(who)) {
      node.append(art('choice-face', avatar(who)));
      node.style.setProperty('--who', CHARACTERS[who].color);
    }
    node.append(el('span', '', rename(choice.text)));
    node.disabled = true;
    return node;
  });
  ui.choices.replaceChildren(...nodes);
  ui.choices.hidden = !nodes.length;
  // 避免連點對話時誤選
  if (nodes.length) setTimeout(() => nodes.forEach(n => { n.disabled = false; }), 380);
}

/** 自由探索：在平面圖上選一個空間，再按下方按鈕過去 */
function renderExplore() {
  const w = where(), choices = story!.currentChoices;
  const open = new Map(choices.map((c, i) => [goOf(c), i]));
  const info = el('div', 'go-info');
  info.setAttribute('aria-live', 'polite');
  let target = -1;
  const go = button('', 'go', () => { if (target >= 0) choose(target); });
  const onPick = (place: string | null) => {
    target = place ? open.get(place) ?? -1 : -1;
    go.disabled = target < 0;
    if (!place) {
      info.replaceChildren(el('p', '', '點平面圖上的空間，看看那裡有誰。'));
      go.textContent = '先選一個空間';
      return;
    }
    const { name, note } = PLACES[place], people = peopleAt(w, place).filter(id => id !== pov);
    const title = el('p', 'go-title', people.length ? `${name}・${names(people, pov)}在這裡` : name);
    const more = target < 0 ? closedReason(place, day, word('seen').split(' ').includes(place), num('slots') <= 0)
      : people.length ? '去找她的話，剩下的時間都會和她一起過。' : note;
    info.replaceChildren(title, el('p', '', more));
    go.textContent = target < 0 ? '現在不能去' : people.length ? `去${name}找${names(people, pov)}` : `去${name}看看`;
  };
  ui.map.replaceChildren(houseMap(w, { open: new Set(open.keys()), onPick }));
  onPick(null);
  ui.choices.replaceChildren(info, go);
  ui.choices.hidden = false;
}

function ring() {
  ui.rings.replaceChildren(...[0, 1, 2].map(i => {
    const node = el('i');
    node.style.animationDelay = `${i * 0.28}s`;
    return node;
  }));
  setTimeout(() => ui.rings.replaceChildren(), 2600);
  if (settings.vibrate) navigator.vibrate?.([70, 60, 70]);
}

function toast(text: string, id?: Id) {
  const node = el('p', 'toast', text);
  if (id) node.style.setProperty('--who', CHARACTERS[id].color);
  const host = ui.toasts.isConnected ? ui.toasts : app;
  host.append(node);
  setTimeout(() => node.remove(), 2600);
}

// ---------- 選單 ----------
type SheetName = 'map' | 'mood' | 'log' | 'menu';
const sheet = el('dialog', 'sheet');
document.body.append(sheet);
sheet.addEventListener('click', event => { if (event.target === sheet) sheet.close(); });
// 關閉後把焦點交回對話區，空白鍵才會推進劇情而不是再打開選單
sheet.addEventListener('close', () => {
  if (ui.root.isConnected) (ui.next.hidden ? ui.root : ui.next).focus({ preventScroll: true });
});

function openSheet(name: SheetName) {
  const titles: Record<SheetName, string> = { map: '平面圖', mood: '目前的關係', log: '對話回顧', menu: '選單' };
  const box = el('div', 'sheet-box');
  const head = el('div', 'sheet-head');
  head.append(el('h2', '', titles[name]), button('關閉', 'tool', () => sheet.close()));
  const body = el('div', 'sheet-body');
  ({ map: mapSheet, mood: moodSheet, log: logSheet, menu: menuSheet })[name](body);
  box.append(head, body);
  sheet.replaceChildren(box);
  sheet.setAttribute('aria-label', titles[name]);
  if (!sheet.open) sheet.showModal();
  if (name === 'log') body.scrollTop = body.scrollHeight;
}

function mapSheet(body: HTMLElement) {
  if (!story) return;
  const w = where();
  const info = el('div', 'go-info');
  info.setAttribute('aria-live', 'polite');
  const onPick = (place: string | null) => {
    if (!place) { info.replaceChildren(el('p', '', w.on ? '點一個空間，看看那裡的樣子。' : '熄燈以後，地圖就不再更新位置了。')); return; }
    const people = peopleAt(w, place), live = residents(w, place);
    info.replaceChildren(el('p', 'go-title', people.length ? `${PLACES[place].name}・${names(people, pov)}在這裡` : PLACES[place].name),
      el('p', '', PLACES[place].note + (live.length ? `住：${names(live, pov)}。` : '')));
  };
  onPick(null);
  body.append(houseMap(w, { onPick }), info);
  if (!w.on) return;
  const list = el('ul', 'whereabouts');
  for (const id of [pov, ...others()]) {
    const row = el('li');
    row.append(face(id, pov), el('span', '', `${CHARACTERS[id].name}　${PLACES[w.at[id]]?.name ?? '不在屋裡'}`));
    list.append(row);
  }
  body.append(list);
}

function mood(h: number, t: number): string {
  if (h >= 70) return t >= 45 ? '她的眼睛一直在找妳' : '很喜歡妳，但還在害怕';
  if (h >= 40) return '在意到有點藏不住';
  if (h >= 20) return '心鈴可能會為妳而響';
  if (h >= 10) return '開始記得妳說過的話';
  if (h >= 4) return '有一點好奇';
  return '還不太認識妳';
}

/** 她對別人的好感比對玩家高時，透露一點跡象 */
function rivalHint(h: number, o: number, rival: string): string {
  if (!isId(rival) || o < 15 || o <= h) return '';
  const name = CHARACTERS[rival].name;
  if (o >= 50) return `她的眼睛一直跟著${name}`;
  if (o >= 30) return `她的心，正往${name}那邊去`;
  return `最近常和${name}待在一起`;
}

function moodSheet(body: HTMLElement) {
  if (!story) return;
  for (const id of others()) {
    const h = num(`h_${id}`), t = num(`t_${id}`), o = num(`o_${id}`);
    const row = el('div', 'mood');
    row.style.setProperty('--who', CHARACTERS[id].color);
    const info = el('div');
    info.append(el('strong', '', CHARACTERS[id].name), el('p', '', mood(h, t)));
    const rival = String(story.variablesState[`p_${id}`] ?? '');
    const hint = rivalHint(h, o, rival);
    if (hint) info.append(el('p', 'rival', hint));
    if (settings.numbers) {
      info.append(meter('心動', h), meter('信任', t));
      if (isId(rival)) info.append(meter(`對${CHARACTERS[rival].name}`, o));
    }
    row.append(art('mood-face', avatar(id)), info);
    body.append(row);
  }
  if (settings.numbers) body.append(el('p', 'note', `曖昧度 ${num('flirt')}／10　觀眾人氣 ${num('pop')}／100`));
  else body.append(el('p', 'note', '想看確切數字，可以到「選單」開啟數值顯示。'));
}

function meter(label: string, value: number) {
  const node = el('label', 'meter');
  const bar = el('progress');
  bar.max = 100;
  bar.value = value;
  node.append(el('span', '', label), bar, el('span', 'meter-value', String(value)));
  return node;
}

function logSheet(body: HTMLElement) {
  body.classList.add('log');
  for (const item of log) {
    const p = el('p', item.who === '選擇' ? 'log-choice' : item.who ? 'log-line' : 'log-line narration');
    if (item.who && item.who !== '選擇') {
      const id = item.who === '我' ? pov : byKey(item.who);
      const name = el('b', '', item.who === '我' ? CHARACTERS[pov].name : rename(item.who));
      if (id) name.style.color = CHARACTERS[id].color;
      p.append(name);
    }
    p.append(rename(item.text));
    body.append(p);
  }
}

const describe = (s: Snapshot) => `${CHARACTERS[s.pov].name}　第 ${s.day} 天・${s.phase}`;
const when = (time: number) => new Date(time).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function saveRows(body: HTMLElement, canSave: boolean) {
  for (const slot of SLOTS) {
    const data = read(slot);
    const row = el('div', 'slot');
    const info = el('div');
    info.append(el('strong', '', slot === 'auto' ? '自動存檔' : `存檔 ${slot}`), el('p', '', data ? `${describe(data)}　${when(data.time)}` : outdated(slot) ? '舊版劇本的存檔，無法接續' : '空的'));
    const actions = el('div', 'slot-actions');
    if (canSave && slot !== 'auto') actions.append(confirmButton('存檔', data || outdated(slot) ? '覆蓋？' : '', () => {
      if (write(slot, snapshot())) openSheet('menu');
      else sheetNote(body, '存檔失敗，瀏覽器可能處於無痕模式或空間不足。');
    }));
    if (data) actions.append(confirmButton('讀取', canSave ? '放棄目前進度？' : '', () => restore(slot, body)));
    row.append(info, actions);
    body.append(row);
  }
}

/** 第一次點擊改為確認文字，第二次才執行 */
function confirmButton(label: string, ask: string, run: () => void) {
  let armed = !ask;
  const node = button(label, 'small', () => {
    if (armed) { run(); return; }
    armed = true;
    node.textContent = ask;
    node.classList.add('armed');
    setTimeout(() => { if (node.isConnected) { armed = false; node.textContent = label; node.classList.remove('armed'); } }, 3000);
  });
  return node;
}

function restore(slot: Slot, body: HTMLElement) {
  const data = read(slot);
  if (data && load(data)) { sheet.close(); return; }
  sheetNote(body, '這份存檔和目前版本的劇本不相容，無法讀取。');
}

function sheetNote(body: HTMLElement, text: string) {
  body.querySelector('.alert')?.remove();
  const node = el('p', 'alert', text);
  node.setAttribute('role', 'alert');
  body.prepend(node);
}

function toggle(label: string, value: boolean, change: (value: boolean) => void) {
  const node = el('label', 'switch');
  const input = el('input');
  input.type = 'checkbox';
  input.checked = value;
  input.addEventListener('change', () => { change(input.checked); writeSettings(settings); });
  node.append(el('span', '', label), input);
  return node;
}

function menuSheet(body: HTMLElement) {
  const playing = !!story && ui.root.isConnected;
  body.append(el('h3', '', '存檔'));
  saveRows(body, playing);

  const transfer = el('div', 'row');
  if (playing) transfer.append(button('匯出存檔', 'small', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot())], { type: 'application/json' }));
    const a = el('a');
    a.href = url;
    a.download = `第十四夜-${CHARACTERS[pov].name}-第${day}天.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }));
  const file = el('input', 'visually-hidden');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.setAttribute('aria-label', '選擇要匯入的存檔');
  file.addEventListener('change', async () => {
    const data = file.files?.[0] ? parse(await file.files[0].text()) : null;
    if (data && load(data)) { sheet.close(); autosave(); } else sheetNote(body, '這個檔案不是有效的存檔，目前進度沒有改變。');
    file.value = '';
  });
  transfer.append(button('匯入存檔', 'small', () => file.click()), file);
  body.append(transfer);

  body.append(el('h3', '', '設定'));
  const size = el('fieldset', 'sizes');
  size.append(el('legend', '', '文字大小'));
  (['標準', '大', '特大'] as const).forEach((label, i) => {
    const option = button(label, 'small', () => {
      settings.size = i as 0 | 1 | 2;
      writeSettings(settings);
      applySettings();
      size.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    });
    option.setAttribute('aria-pressed', String(settings.size === i));
    size.append(option);
  });
  body.append(size,
    toggle('顯示心動與信任數值', settings.numbers, v => { settings.numbers = v; }),
    toggle('心鈴響起時震動', settings.vibrate, v => { settings.vibrate = v; }));
  if (playing) body.append(button('回到標題（進度已自動存檔）', 'wide', () => { sheet.close(); showTitle(); }));
}

// ---------- 標題、選角、結尾 ----------
function showTitle() {
  const root = el('main', 'title');
  const words = el('div', 'title-words');
  words.append(art('title-moon', moon(LAST_DAY, 120)), el('h1', '', '第十四夜'), el('p', '', '五個人，十四天。喜歡的話，鈴會先響。'));
  const actions = el('div', 'title-actions');
  const auto = read('auto');
  if (auto) {
    const go = button('', 'primary', () => { if (!load(auto)) { go.disabled = true; go.textContent = '存檔和新版劇本不相容'; } });
    go.append(el('span', '', '繼續'), el('small', '', describe(auto)));
    actions.append(go);
  }
  if (outdated('auto')) actions.append(el('p', 'title-note', '劇本改版了，之前的進度無法接續，請重新開始。'));
  actions.append(button('新的開始', auto ? 'secondary' : 'primary', showSelect), button('讀取與設定', 'secondary', () => openSheet('menu')));
  root.append(art('title-scene', scene('night', 0, 'YMin')), words, actions, el('p', 'credit', '目前開放三位主角。人物與情節皆為虛構。'));
  app.replaceChildren(root);
}

function showSelect() {
  const root = el('main', 'select');
  const head = el('header', 'select-head');
  head.append(button('返回', 'tool', showTitle), el('h1', '', '妳是誰？'));
  const list = el('div', 'select-list');
  for (const id of [...IDS].sort((a, b) => Number(CHARACTERS[b].playable) - Number(CHARACTERS[a].playable))) {
    const c = CHARACTERS[id];
    const card = button('', 'card', () => start(id));
    card.style.setProperty('--who', c.color);
    card.disabled = !c.playable;
    const info = el('div', 'card-info');
    info.append(el('strong', '', c.full), el('span', 'card-job', `${c.age} 歲・${c.job}`), el('p', '', c.line));
    if (!c.playable) info.append(el('span', 'card-lock', '之後開放'));
    card.append(art('card-art', portrait(id, 'normal')), info);
    list.append(card);
  }
  root.append(head, list);
  app.replaceChildren(root);
  scrollTo(0, 0);
}

/** 沒有走到最好的結局時，給一句下次可以怎麼做的提示 */
const ENDINGS_HINT: Record<string, string> = {
  hand: '想看滿月的結局，第十二天關掉攝影機的那一小時，要接住她說的秘密。',
  other: '她的心會往陪著她的人那裡去。自由時間多去找她，約會也選她。',
  missed: '自由時間和約會多選同一個人，她才會放心走向妳。',
  chaos: '白天約了一個人，晚上卻寫給另一個人，最後都會被攤開來看。',
};

/** 結局代號對應的標題與說明；她是玩家最後走向的人 */
function endingText(kind: string, her: string): [string, string] {
  switch (kind) {
    case 'true': return ['滿月', `妳和${her}，在半路上碰到了彼此。`];
    case 'hand': return ['牽手', `妳牽到了${her}的手。還有一些話，可以之後慢慢說。`];
    case 'other': return ['她走向別人', `妳走到了${her}的燈籠前，她已經往另一個方向去了。`];
    case 'missed': return ['錯過', `妳走到了${her}面前。那一晚，她沒有動身。`];
    case 'chaos': return ['修羅場', '每一則簡訊都送到了，沒有一則說完整。'];
    default: return ['一個人的月亮', '妳留在自己的燈籠旁邊，然後一個人回家。'];
  }
}

function showEnding() {
  const root = el('main', 'ending');
  const kind = word('ending'), chosen = word('end_who');
  const [title, lead] = endingText(kind, isId(chosen) ? CHARACTERS[chosen].name : '她');
  const rank = (id: Id) => (id === chosen && kind !== 'alone' ? 1000 : 0) + num(`h_${id}`);
  const ranked = [...others()].sort((a, b) => rank(b) - rank(a));
  root.append(art('ending-moon', moon(day, 88)), el('p', 'ending-kind', `${CHARACTERS[pov].name}的結局`), el('h1', '', title), el('p', 'ending-lead', lead));
  for (const id of ranked) {
    const h = num(`h_${id}`), o = num(`o_${id}`), rival = String(story!.variablesState[`p_${id}`] ?? '');
    const row = el('div', 'mood');
    row.style.setProperty('--who', CHARACTERS[id].color);
    const info = el('div');
    info.append(el('strong', '', CHARACTERS[id].name), el('p', '', mood(h, num(`t_${id}`))));
    const hint = rivalHint(h, o, rival);
    if (hint) info.append(el('p', 'rival', hint));
    if (settings.numbers) info.append(meter('心動', h), meter('信任', num(`t_${id}`)));
    row.append(art('mood-face', avatar(id, h >= 20 ? 'shy' : 'normal')), info);
    root.append(row);
  }
  const actions = el('div', 'title-actions');
  actions.append(button('換一個人再玩一次', 'primary', showSelect), button('回到標題', 'secondary', showTitle));
  root.append(actions);
  if (ENDINGS_HINT[kind]) root.insertBefore(el('p', 'note', ENDINGS_HINT[kind]), actions);
  app.replaceChildren(root);
  scrollTo(0, 0);
}

// ---------- 鍵盤 ----------
document.addEventListener('keydown', event => {
  if (sheet.open || !ui.root.isConnected || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const n = Number(event.key);
  if (n >= 1 && n <= 9) { ui.choices.querySelectorAll('button')[n - 1]?.click(); return; }
  if ((event.key === ' ' || event.key === 'Enter') && !(event.target as Element).closest('button')) { event.preventDefault(); advance(); }
});

buildGame();
applySettings();
showTitle();
