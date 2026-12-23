// 將 story/*.ink 依檔名順序合併後編譯成 Ink JSON。
import fs from 'node:fs';
import path from 'node:path';
import { Compiler, CompilerOptions } from 'inkjs/full';

export const storyDir = path.resolve(import.meta.dirname, '../story');

export function compileStory() {
  const files = fs.readdirSync(storyDir).filter(f => f.endsWith('.ink')).sort();
  const lineMap = [];
  const source = files.map(f => {
    const text = fs.readFileSync(path.join(storyDir, f), 'utf8').replace(/\r\n/g, '\n');
    text.split('\n').forEach((_, i) => lineMap.push(`${f}:${i + 1}`));
    return text;
  }).join('\n');
  const problems = [];
  const report = (message, type) => problems.push({
    type,
    message: message.replace(/line (\d+)/, (_, n) => lineMap[n - 1] ?? `line ${n}`),
  });
  let json = null;
  try {
    json = new Compiler(source, new CompilerOptions(null, [], false, report)).Compile().ToJson();
  } catch (error) {
    if (!problems.length) throw error;
  }
  const text = problems.map(p => p.message).join('\n');
  if (!json) throw new Error('Ink 編譯失敗\n' + text);
  return { json, warnings: text };
}
