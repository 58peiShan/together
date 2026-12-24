// 遊戲內的平面圖：示意圖，不照實際比例。地點代號與 story/01-explore.ink 相同。
import { CHARACTERS, IDS, type Id } from './characters';
import { avatar } from './silhouettes';

export type Floor = 1 | 2 | 3;
interface Place { name: string; floor: Floor; note: string; /** 圖上的換行寫法 */ label?: string }

export const PLACES: Record<string, Place> = {
  beach: { name: '沙灘', floor: 1, note: '從院子的缺口出去，跨過海堤就到了。' },
  deck: { name: '木平台', floor: 1, note: '客廳落地窗外，有五張面海的摺疊椅。' },
  garden: { name: '院子', floor: 1, note: '火山石矮牆圍著草地，最角落有一叢小花。' },
  living: { name: '客廳', floor: 1, note: '整面落地窗對著海，大家集合的地方。' },
  kitchen: { name: '廚房', floor: 1, note: '和客廳相通，中島上掛著三盞吊燈。' },
  back: { name: '後門', floor: 1, note: '廚房後門外的小屋簷，剛好能坐兩個人。' },
  staff: { name: '工作人員室', label: '工作\n人員室', floor: 1, note: '二十四小時有人看著螢幕，嘉賓不能進去。' },
  entrance: { name: '玄關', floor: 1, note: '石板地、鞋櫃，和五雙一樣的室內拖。' },
  laundry: { name: '洗衣間', floor: 1, note: '很窄，三台機器，總是暖暖的。' },
  storage: { name: '儲藏室', floor: 1, note: '沒有窗戶，塞滿棉被，全屋最安靜。' },
  garage: { name: '車庫', floor: 1, note: '停著一台方方的舊車，收音機還會響。' },
  balcony: { name: '陽台', floor: 2, note: '兩間房共用的長陽台，正對著海。' },
  room3: { name: '三人房', floor: 2, note: '三張單人床排成一排，在樓梯左邊。' },
  lounge: { name: '起居角', floor: 2, note: '窗邊的長椅和書櫃，一上樓就看得到。' },
  room2: { name: '雙人房', floor: 2, note: '兩張單人床各靠一面牆，在樓梯右邊。' },
  roof: { name: '屋頂', floor: 3, note: '水塔、曬衣繩，和一整圈的海。' },
};
/** 只畫出來、不能進去的空間 */
const FIXED: Record<string, { name: string; floor: Floor }> = {
  stairs1: { name: '樓梯', floor: 1 }, yard: { name: '前庭', floor: 1 },
  bathA: { name: '浴室', floor: 2 }, vanity: { name: '梳妝間', floor: 2 }, stairs2: { name: '樓梯', floor: 2 }, bathB: { name: '浴室', floor: 2 }, luggage: { name: '行李間', floor: 2 },
  line: { name: '曬衣繩', floor: 3 }, tank: { name: '水塔', floor: 3 }, stairs3: { name: '樓梯', floor: 3 },
};
const FLOORS: [Floor, string][] = [[1, '一樓'], [2, '二樓'], [3, '屋頂']];

export interface Where {
  me: Id;
  /** 每個人現在的地點；"out" 代表外出 */
  at: Record<Id, string>;
  /** 每個人的房間；空字串代表還沒分房 */
  room: Record<Id, string>;
  /** 熄燈後不顯示位置 */
  on: boolean;
}

const nameOf = (id: Id, me: Id) => (id === me ? '我' : CHARACTERS[id].name);
export const peopleAt = (w: Where, place: string): Id[] => (w.on ? IDS.filter(id => w.at[id] === place) : []);
export const names = (ids: Id[], me: Id) => ids.map(id => nameOf(id, me)).join('、');
export const residents = (w: Where, place: string): Id[] => IDS.filter(id => w.room[id] === place);

/** 現在為什麼不能去 */
export function closedReason(place: string, day: number, seen: boolean, late: boolean): string {
  if (place === 'staff') return PLACES.staff.note;
  if (seen) return '剛剛已經去過了。';
  if (day === 3 && ['beach', 'garden', 'deck', 'roof'].includes(place)) return '雨太大了，今天不能到外面。';
  if (place === 'room2' || place === 'room3') return day === 1 ? '房間還沒有分，門是鎖著的。' : '這是別人的房間，現在沒有人在。';
  if (day > 4) return late ? '沒有人在，時間也不夠了。' : '現在不方便過去。';
  if (day === 1 && place === 'kitchen') return '大家剛剛都在這裡，沒有看到鑰匙。';
  if (day === 1 && place === 'beach') return '鑰匙藏在房子裡，不用跑到沙灘。';
  if (place === 'back') return day === 1 ? '屋簷下空空的，藏不住東西。' : '外面沒有燈，太暗了。';
  return late ? '沒有人在，時間也不夠了。' : '現在不方便過去。';
}

export function face(id: Id, me: Id): HTMLElement {
  const node = document.createElement('span');
  node.className = `face${id === me ? ' me' : ''}`;
  node.style.setProperty('--who', CHARACTERS[id].color);
  node.innerHTML = avatar(id);
  return node;
}

export interface HouseOptions {
  /** 可以前往的地點；不給代表只能查看 */
  open?: Set<string>;
  onPick: (place: string | null) => void;
}

/** 樓層切換＋平面圖。點房間只會選取，真正前往由外層按鈕確認 */
export function houseMap(w: Where, { open, onPick }: HouseOptions): HTMLElement {
  const root = document.createElement('div');
  root.className = 'house';
  const tabs = document.createElement('div');
  tabs.className = 'floors';
  const board = document.createElement('div');
  root.append(tabs, board);
  let picked = '';

  const pick = (place: string) => {
    picked = picked === place ? '' : place;
    board.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.place === picked)));
    onPick(picked || null);
  };

  const show = (floor: Floor) => {
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.floor === String(floor))));
    board.className = `board floor-${floor}`;
    const cells: HTMLElement[] = [];
    if (floor < 3) {
      const shell = document.createElement('div');
      shell.className = 'shell';
      cells.push(shell);
    }
    for (const [key, item] of Object.entries(FIXED)) {
      if (item.floor !== floor) continue;
      const cell = document.createElement('div');
      cell.className = 'cell fixed';
      cell.style.gridArea = key;
      cell.textContent = item.name;
      cells.push(cell);
    }
    for (const [key, item] of Object.entries(PLACES)) {
      if (item.floor !== floor) continue;
      const people = peopleAt(w, key);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `cell room at-${key}`;
      cell.style.gridArea = key;
      cell.dataset.place = key;
      cell.setAttribute('aria-pressed', 'false');
      cell.setAttribute('aria-label', `${item.name}${people.length ? `，${names(people, w.me)}在這裡` : ''}`);
      if (key === 'staff' || (open && !open.has(key))) cell.classList.add('shut');
      const label = document.createElement('span');
      label.textContent = item.label ?? item.name;
      const faces = document.createElement('span');
      faces.className = 'faces';
      faces.append(...people.map(id => face(id, w.me)));
      cell.append(label, faces);
      cell.addEventListener('click', () => pick(key));
      cells.push(cell);
    }
    board.replaceChildren(...cells);
  };

  for (const [floor, label] of FLOORS) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.dataset.floor = String(floor);
    const here = w.on ? IDS.filter(id => PLACES[w.at[id]]?.floor === floor) : [];
    const dots = document.createElement('span');
    dots.className = 'dots';
    dots.append(...here.map(id => {
      const dot = document.createElement('i');
      dot.style.background = CHARACTERS[id].color;
      return dot;
    }));
    tab.append(label, dots);
    tab.setAttribute('aria-label', `${label}${here.length ? `，${names(here, w.me)}` : ''}`);
    tab.addEventListener('click', () => { picked = ''; show(floor); onPick(null); });
    tabs.append(tab);
  }
  show(PLACES[w.at[w.me]]?.floor ?? 1);
  return root;
}
