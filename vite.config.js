import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { readFileSync } from 'node:fs';

const poems = JSON.parse(readFileSync(new URL('./src/data/poems.json', import.meta.url), 'utf8'));

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  ssgOptions: {
    dirStyle: 'nested',
    formatting: 'none',
    // у каждого стихотворения своя заранее отрисованная страница на обоих языках
    includedRoutes(paths) {
      const ids = poems.map((p) => String(p.id));
      return paths.flatMap((raw) => {
        const p = raw.replace(/\(.*?\)/g, '');
        if (p === '/:id') return ids.map((id) => `/${id}`);
        if (p === '/no/:id') return ids.map((id) => `/no/${id}`);
        return p.includes(':') ? [] : [p];
      });
    },
  },
});
