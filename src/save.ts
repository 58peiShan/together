import { isId, type Id, type Pose } from './characters';
import { isPose } from './silhouettes';

export interface Line { who: string; text: string; phone?: boolean }
export interface Stage { group: boolean; cast: { id: Id; pose: Pose }[]; focus: Id | null }
/** 劇本大改、舊進度接不上時加一 */
export const VERSION = 2;

export interface Snapshot {
  version: typeof VERSION;
  pov: Id;
  ink: string;
  line: Line;
  stage: Stage;
  bg: string;
  day: number;
  phase: string;
  ended: boolean;
  log: Line[];
  time: number;
}
export interface Settings { size: 0 | 1 | 2; numbers: boolean; vibrate: boolean }

export type Slot = 'auto' | '1' | '2' | '3';
export const SLOTS: Slot[] = ['auto', '1', '2', '3'];

const key = (slot: Slot) => `fourteenth-night:save:${slot}`;
const SETTINGS = 'fourteenth-night:settings';

function valid(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<Snapshot>;
  return s.version === VERSION && typeof s.pov === 'string' && isId(s.pov) && typeof s.ink === 'string'
    && typeof s.day === 'number' && typeof s.phase === 'string' && typeof s.bg === 'string' && typeof s.time === 'number'
    && !!s.line && typeof s.line.text === 'string' && typeof s.line.who === 'string'
    && !!s.stage && Array.isArray(s.stage.cast) && s.stage.cast.every(c => c && isId(c.id) && isPose(c.pose))
    && Array.isArray(s.log) && s.log.every(l => l && typeof l.text === 'string' && typeof l.who === 'string');
}

export function read(slot: Slot): Snapshot | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(slot)) ?? 'null');
    return valid(value) ? value : null;
  } catch { return null; }
}

/** 這一格是不是舊版劇本的存檔 */
export function outdated(slot: Slot): boolean {
  try {
    const version = (JSON.parse(localStorage.getItem(key(slot)) ?? 'null') as { version?: unknown } | null)?.version;
    return typeof version === 'number' && version < VERSION;
  } catch { return false; }
}

/** 回傳是否成功（無痕模式或空間不足時會失敗） */
export function write(slot: Slot, data: Snapshot): boolean {
  try { localStorage.setItem(key(slot), JSON.stringify(data)); return true; } catch { return false; }
}

export function parse(text: string): Snapshot | null {
  try { const value: unknown = JSON.parse(text); return valid(value) ? value : null; } catch { return null; }
}

export function readSettings(): Settings {
  const base: Settings = { size: 0, numbers: false, vibrate: true };
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS) ?? '{}') as Partial<Settings>;
    if (s.size === 0 || s.size === 1 || s.size === 2) base.size = s.size;
    if (typeof s.numbers === 'boolean') base.numbers = s.numbers;
    if (typeof s.vibrate === 'boolean') base.vibrate = s.vibrate;
  } catch { /* 使用預設值 */ }
  return base;
}
export function writeSettings(s: Settings) {
  try { localStorage.setItem(SETTINGS, JSON.stringify(s)); } catch { /* 無法保存時，本次仍有效 */ }
}
