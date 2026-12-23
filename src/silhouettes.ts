// 剪影立繪：不畫五官，只靠髮型、衣著、姿態與代表物辨認。外型依 docs/characters.md。
import type { Id, Pose } from './characters';

export const isPose = (value: unknown): value is Pose => ['normal', 'happy', 'shy', 'hurt'].includes(value as string);

type P = [number, number];
type Arm = [P, P, P];
type Sleeve = 'long' | 'short' | 'puff';

interface Tone { hair: string; cloth: string; cloth2: string; skin: string; accent: string; edge: string }

const TONES: Record<Id, Tone> = {
  hyun: { hair: '#2a1220', cloth: '#5e2a44', cloth2: '#4a1f35', skin: '#96506f', accent: '#f6b7cd', edge: '#381628' },
  kangki: { hair: '#2c1f08', cloth: '#6b4d17', cloth2: '#523a0f', skin: '#a37a34', accent: '#f8d98f', edge: '#3a290a' },
  wan: { hair: '#0d1c33', cloth: '#234a7c', cloth2: '#1a3860', skin: '#4a77ae', accent: '#a5cbf8', edge: '#122845' },
  suyoung: { hair: '#0c2416', cloth: '#245c39', cloth2: '#1a452a', skin: '#4a8c63', accent: '#a4e3b9', edge: '#12321e' },
  lin: { hair: '#1f1236', cloth: '#533a86', cloth2: '#402b6a', skin: '#8064b4', accent: '#d6c1fb', edge: '#2b1a4a' },
};

const HEIGHT: Record<Id, number> = { hyun: 160, kangki: 160, wan: 166, suyoung: 163, lin: 158 };
const SLEEVE: Record<Id, Sleeve> = { hyun: 'long', kangki: 'short', wan: 'long', suyoung: 'short', lin: 'puff' };

const L: P = [90, 126], R: P = [150, 126];
const hangL: Arm = [L, [80, 188], [79, 246]], hangR: Arm = [R, [160, 188], [161, 246]];

const POSES: Record<Id, Record<Pose, { arms: [Arm, Arm]; tilt?: number; dy?: number }>> = {
  hyun: {
    normal: { arms: [hangL, hangR] },
    happy: { arms: [hangL, hangR], tilt: 7, dy: 3 },
    shy: { arms: [hangL, [R, [186, 96], [143, 92]]], tilt: -13 },
    hurt: { arms: [[L, [82, 184], [142, 174]], [R, [160, 186], [98, 180]]] },
  },
  kangki: {
    normal: { arms: [[L, [76, 186], [117, 234]], [R, [164, 186], [123, 234]]], tilt: 4 },
    happy: { arms: [[L, [72, 178], [116, 150]], [R, [168, 178], [124, 150]]], tilt: -6 },
    shy: { arms: [[L, [72, 186], [94, 250]], hangR], tilt: -11, dy: 2 },
    hurt: { arms: [[L, [80, 190], [138, 218]], [R, [166, 186], [148, 228]]], tilt: 10, dy: 4 },
  },
  wan: {
    normal: { arms: [hangL, [R, [187, 162], [147, 118]]], tilt: 4 },
    happy: { arms: [[L, [68, 176], [106, 198]], [R, [172, 176], [134, 198]]], tilt: -15 },
    shy: { arms: [[L, [58, 112], [92, 66]], [R, [182, 112], [148, 66]]], tilt: 7, dy: 2 },
    hurt: { arms: [hangL, hangR], tilt: 17 },
  },
  suyoung: {
    normal: { arms: [[L, [54, 176], [92, 212]], [R, [186, 168], [158, 124]]], tilt: 5 },
    happy: { arms: [hangL, [R, [184, 150], [133, 84]]], tilt: -6 },
    shy: { arms: [[L, [78, 186], [110, 202]], [R, [162, 186], [130, 198]]], tilt: -12, dy: 3 },
    hurt: { arms: [[L, [88, 182], [114, 160]], [R, [152, 182], [126, 160]]], tilt: 11, dy: 4 },
  },
  lin: {
    normal: { arms: [hangL, [R, [188, 176], [148, 210]]], tilt: -4 },
    happy: { arms: [[L, [60, 82], [64, 26]], [R, [180, 82], [176, 26]]], tilt: 5 },
    shy: { arms: [hangL, [R, [200, 134], [182, 88]]], tilt: -9 },
    hurt: { arms: [hangL, hangR], tilt: 9, dy: 4 },
  },
};

const d = (points: P[]) => 'M' + points.map(p => p.join(' ')).join('L');

function arm([s, e, h]: Arm, t: Tone, sleeve: Sleeve): string {
  const line = (pts: P[], color: string, w: number) =>
    `<path d="${d(pts)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hand = `<circle cx="${h[0]}" cy="${h[1]}" r="7.5" fill="${t.skin}"/>`;
  if (sleeve === 'long') return line([s, e, h], t.edge, 21) + line([s, e, h], t.cloth, 17) + hand;
  const mid: P = [s[0] + (e[0] - s[0]) * 0.62, s[1] + (e[1] - s[1]) * 0.62];
  const bare = line([s, e, h], t.edge, 17) + line([s, e, h], t.skin, 13) + hand;
  if (sleeve === 'short') return bare + line([s, mid], t.edge, 24) + line([s, mid], t.cloth, 21);
  const puff: P = [s[0] + (e[0] - s[0]) * 0.22, s[1] + (e[1] - s[1]) * 0.22];
  return bare + `<circle cx="${puff[0]}" cy="${puff[1]}" r="20" fill="${t.cloth}" stroke="${t.edge}" stroke-width="2"/>`;
}

const legs = (t: Tone, bottom = 520) =>
  `<path d="M100 250L104 ${bottom}L115 ${bottom}L119 260L121 260L125 ${bottom}L136 ${bottom}L140 250Z" fill="${t.skin}"/>`;
const heels = (t: Tone) =>
  `<path d="M101 514L117 514L118 548L98 548Q96 540 103 534ZM139 514L123 514L122 548L142 548Q144 540 137 534Z" fill="${t.hair}"/>`;

interface Part { back: string; body: string; head: string; front: string; over?: string }

function parts(id: Id, pose: Pose, t: Tone): Part {
  const face = `<path d="M112 84L112 114L128 114L128 84Z" fill="${t.skin}"/><ellipse cx="120" cy="62" rx="24" ry="30" fill="${t.skin}"/>`;
  const torso = (bottom: number) => `<path d="M112 108Q92 112 86 126L95 200L92 ${bottom}L148 ${bottom}L145 200L154 126Q148 112 128 108Z" fill="${t.cloth}"/>`;
  switch (id) {
    case 'hyun':
      return {
        back: `<path d="M120 24Q82 24 82 70L78 218L162 218L158 70Q158 24 120 24Z" fill="${t.hair}"/>`,
        body: legs(t) + heels(t)
          + `<path d="M110 108Q90 112 82 128L90 205L68 432Q120 446 172 432L150 205L158 128Q150 112 130 108L120 150Z" fill="${t.cloth}"/>`
          + `<path d="M120 150L118 438L124 438Z" fill="${t.edge}"/><path d="M88 200H152V213H88Z" fill="${t.edge}"/>`
          + `<path d="M108 108L98 140L120 168L142 140L132 108L120 132Z" fill="${t.cloth2}"/>`
          + `<g fill="none" stroke="${t.accent}" stroke-width="3"><circle cx="141" cy="266" r="5"/><circle cx="151" cy="265" r="5"/><path d="M143 271L148 280M149 270L145 280"/></g><path d="M134 279L160 277L162 312L136 314Z" fill="${t.cloth2}"/>`,
        head: face,
        front: `<path d="M120 26Q90 26 90 74L86 150Q98 118 98 80Q100 50 120 38Q140 50 142 80Q142 118 154 150L150 74Q150 26 120 26Z" fill="${t.hair}"/>`,
      };
    case 'kangki':
      return {
        back: '',
        body: `<path d="M88 245L78 522L114 522L120 290L126 522L162 522L152 245Z" fill="${t.cloth2}"/>`
          + `<path d="M80 518H112Q116 536 114 540H70Q70 528 80 518ZM160 518H128Q124 536 126 540H170Q170 528 160 518Z" fill="${t.hair}"/><path d="M68 538H115V547H68ZM125 538H172V547H125Z" fill="${t.accent}"/>`
          + `<path d="M108 108Q84 112 76 128L80 268Q120 276 160 268L164 128Q156 112 132 108Q120 120 108 108Z" fill="${t.cloth}"/>`,
        head: face,
        front: `<circle cx="120" cy="17" r="17" fill="${t.hair}"/><path d="M106 27Q120 34 134 27" stroke="${t.accent}" stroke-width="4" fill="none"/>`
          + `<path d="M120 29Q92 29 94 68Q96 50 112 46Q134 48 146 68Q148 29 120 29Z" fill="${t.hair}"/>`
          + `<path d="M96 62Q90 78 94 92M145 62Q150 76 146 88" stroke="${t.hair}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      };
    case 'wan': {
      const on = pose === 'shy';
      const phones = on
        ? `<path d="M91 62Q90 20 120 20Q150 20 149 62" fill="none" stroke="${t.accent}" stroke-width="6"/><rect x="82" y="52" width="14" height="26" rx="7" fill="${t.accent}"/><rect x="144" y="52" width="14" height="26" rx="7" fill="${t.accent}"/>`
        : '';
      return {
        back: `<path d="M120 20Q96 14 86 34Q70 42 76 62Q64 76 74 92Q70 112 90 116Q104 124 120 118Q136 124 150 116Q170 112 166 92Q176 76 164 62Q170 42 154 34Q144 14 120 20Z" fill="${t.hair}"/>`,
        body: `<path d="M92 200L74 516L116 516L120 270L124 516L166 516L148 200Z" fill="${t.cloth2}"/><path d="M80 512H116V548H68Q70 534 80 528ZM160 512H124V548H172Q170 534 160 528Z" fill="${t.hair}"/>` + torso(212),
        head: face,
        front: `<path d="M120 24Q90 22 90 60Q86 78 92 96Q98 84 97 66Q112 62 122 46Q130 62 143 66Q142 84 148 96Q154 78 150 60Q150 22 120 24Z" fill="${t.hair}"/>` + phones,
        over: on ? '' : `<path d="M98 122Q120 146 142 122" fill="none" stroke="${t.accent}" stroke-width="6"/><rect x="89" y="104" width="15" height="25" rx="7" fill="${t.accent}"/><rect x="136" y="104" width="15" height="25" rx="7" fill="${t.accent}"/>`,
      };
    }
    case 'suyoung': {
      const leash: Record<Pose, string> = {
        normal: `<g fill="none" stroke="${t.accent}" stroke-width="4.5"><ellipse cx="163" cy="146" rx="9" ry="26"/><ellipse cx="170" cy="150" rx="9" ry="28"/><path d="M176 172Q184 196 178 214"/></g>`,
        happy: `<g fill="none" stroke="${t.accent}" stroke-width="4.5"><ellipse cx="78" cy="268" rx="9" ry="24"/><ellipse cx="85" cy="270" rx="8" ry="22"/></g>`,
        shy: `<g fill="none" stroke="${t.accent}" stroke-width="4.5"><path d="M108 194Q120 188 132 194M108 201Q120 195 132 201M130 200Q138 236 126 268"/></g>`,
        hurt: `<g fill="none" stroke="${t.accent}" stroke-width="4.5"><path d="M110 156H130M110 164H130M114 166Q104 214 112 250"/></g>`,
      };
      return {
        back: '',
        body: legs(t, 540) + `<path d="M98 196H142V214H98Z" fill="${t.skin}"/>`
          + `<path d="M96 206H144L158 306Q120 316 82 306Z" fill="${t.cloth2}"/><path d="M96 206H144V215H96Z" fill="${t.accent}"/>`
          + `<path d="M97 404H119L118 536H122L121 404H143L142 530V548H122V538H118V548H92V530Z" fill="${t.hair}"/>`
          + `<path d="M112 108Q92 112 86 126L95 192H145L154 126Q148 112 128 108Q120 122 112 108Z" fill="${t.cloth}"/>`,
        head: face,
        front: `<path d="M120 25Q86 25 87 64L84 95L101 97L100 66Q110 60 114 44Q126 58 141 62L140 97L156 95L153 64Q154 25 120 25Z" fill="${t.hair}"/>`,
        over: leash[pose],
      };
    }
    case 'lin': {
      const back = pose === 'hurt';
      const script = `<g transform="rotate(${back ? 24 : 14} 79 250)"><rect x="71" y="222" width="16" height="58" rx="6" fill="${t.accent}"/><path d="M71 236H87M71 264H87" stroke="${t.edge}" stroke-width="2"/></g>`;
      const tail = `<path d="M124 26Q150 2 176 24Q202 52 190 104Q186 138 168 156Q176 118 166 86Q158 48 130 42Z" fill="${t.hair}"/>`;
      return {
        back: back ? '' : tail,
        body: legs(t) + `<path d="M102 512L116 512L118 548H113L112 532L100 548H94Q96 532 102 524ZM138 512L124 512L122 548H127L128 532L140 548H146Q144 532 138 524Z" fill="${t.accent}"/>`
          + `<path d="M108 108Q92 112 88 126L97 198Q74 300 58 396Q120 418 182 396Q166 300 143 198L152 126Q148 112 132 108Q120 126 108 108Z" fill="${t.cloth}"/>`
          + `<path d="M96 194H144V205H96Z" fill="${t.edge}"/><path d="M58 396Q120 418 182 396L179 380Q120 402 61 380Z" fill="${t.cloth2}"/>`,
        head: face,
        front: back
          ? `<ellipse cx="120" cy="58" rx="27" ry="33" fill="${t.hair}"/><path d="M112 30Q100 60 108 112Q118 150 130 158Q126 120 136 92Q142 60 128 30Z" fill="${t.hair}" stroke="${t.edge}" stroke-width="2"/><circle cx="120" cy="32" r="6" fill="${t.accent}"/>`
          : `<path d="M120 28Q91 28 93 70Q96 52 108 46Q132 50 147 70Q149 28 120 28Z" fill="${t.hair}"/><circle cx="134" cy="30" r="6" fill="${t.accent}"/>`,
        over: pose === 'happy' ? '' : script,
      };
    }
  }
}

function figure(id: Id, pose: Pose): string {
  const t = TONES[id], p = POSES[id][pose], part = parts(id, pose, t);
  const headMove = `translate(0 ${p.dy ?? 0}) rotate(${p.tilt ?? 0} 120 108)`;
  const arms = p.arms.map(a => arm(a, t, SLEEVE[id])).join('');
  const armsUnderHead = pose === 'shy' && id === 'hyun';
  const head = `<g transform="${headMove}">${part.head}${part.front}</g>`;
  // 及腰長髮只跟著頭轉一點，不然會像一塊板子甩出去
  const backMove = id === 'hyun' ? `translate(0 ${p.dy ?? 0}) rotate(${(p.tilt ?? 0) * 0.3} 120 40)` : headMove;
  return `<g transform="${backMove}">${part.back}</g>${part.body}${armsUnderHead ? arms + head : head + arms}${part.over ?? ''}`;
}

/** 全身立繪 */
export function portrait(id: Id, pose: Pose): string {
  const k = HEIGHT[id] / 166;
  return `<svg viewBox="30 -8 180 560" class="figure" aria-hidden="true"><g transform="translate(120 548) scale(${k}) translate(-120 -548)">${figure(id, pose)}</g></svg>`;
}

/** 頭像 */
export function avatar(id: Id, pose: Pose = 'normal'): string {
  return `<svg viewBox="58 -6 136 136" class="avatar avatar-${id}" aria-hidden="true">${figure(id, pose)}</svg>`;
}
