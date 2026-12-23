import { defineConfig } from 'vite';
import { compileStory, storyDir } from './scripts/compile-ink.mjs';

const ID = 'virtual:story';

/** @returns {import('vite').Plugin} */
function ink() {
  return {
    name: 'ink-story',
    resolveId: id => (id === ID ? '\0' + ID : undefined),
    load(id) {
      if (id !== '\0' + ID) return;
      const { json, warnings } = compileStory();
      if (warnings) this.warn(warnings);
      return `export default ${JSON.stringify(json)}`;
    },
    configureServer(server) {
      server.watcher.add(storyDir);
      server.watcher.on('change', file => {
        if (!file.endsWith('.ink')) return;
        const mod = server.moduleGraph.getModuleById('\0' + ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

// cssMinify 關閉：Lightning CSS 在 Windows 上光載入就要約 20 秒，而樣式檔只有 13 KB。
export default defineConfig({ base: './', plugins: [ink()], build: { cssMinify: false } });
