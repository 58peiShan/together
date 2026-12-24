export const IDS = ['hyun', 'kangki', 'wan', 'suyoung', 'lin'] as const;
export type Id = (typeof IDS)[number];
export type Pose = 'normal' | 'happy' | 'shy' | 'hurt';

export interface Character {
  /** 劇本（.ink）裡使用的名字；改了要連同 FORMER 一起處理 */
  key: string;
  /** 平常稱呼用的名字；full 是全名 */
  name: string;
  full: string;
  age: number;
  job: string;
  color: string;
  line: string;
  playable: boolean;
}

export const CHARACTERS: Record<Id, Character> = {
  hyun: { key: '柱現', name: '柱現', full: '裴柱現', age: 35, job: '花店店長', color: '#E88FB0', line: '話很少，笑聲很大。越在意，退得越遠。', playable: true },
  kangki: { key: '康琪', name: '康琪', full: '康琪', age: 32, job: '流行舞舞者', color: '#E3B75F', line: '記得每個人累不累，忘了算自己。', playable: false },
  wan: { key: '孫完', name: '孫完', full: '孫完', age: 32, job: '電台 DJ', color: '#5C95DB', line: '能接住所有冷場，接不住自己的真心。', playable: false },
  suyoung: { key: '秀英', name: '秀英', full: '朴秀英', age: 30, job: '動保團體專員', color: '#5DB57B', line: '替狗說話能說一整天，輪到自己就詞窮。', playable: true },
  lin: { key: '琳', name: '琳', full: '金琳', age: 27, job: '演員', color: '#A585DC', line: '等著小說般的戀愛，枕頭下藏著一份合約。', playable: true },
};

/** 五位嘉賓以外，也有名牌的說話者 */
export const EXTRAS = ['我', '製作人', '智友', '經紀人', '工讀生', '隨身聽'];

export const isId = (value: string): value is Id => (IDS as readonly string[]).includes(value);

/** 改名前的名字。改名以前的存檔裡還留著，顯示時換成現在的名字 */
const FORMER: Partial<Record<Id, string>> = { hyun: '裴現' };

const renames = IDS.flatMap(id => [FORMER[id], CHARACTERS[id].key].map(from => ({ from, to: CHARACTERS[id].name })))
  .filter((r): r is { from: string; to: string } => !!r.from && r.from !== r.to);
export const rename = (text: string) => renames.reduce((t, r) => t.replaceAll(r.from, r.to), text);

export const byKey = (key: string) => IDS.find(id => CHARACTERS[id].key === key || FORMER[id] === key);
