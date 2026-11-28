import { ViteSSG } from 'vite-ssg';
import App from './App.vue';
import { routes } from './routes.js';
// латиница и æøå — Schibsted Grotesk (Bakken & Bæck, Осло); кириллицы в нём нет,
// её подхватывает Onest — близкий по пропорциям гротеск
import '@fontsource-variable/schibsted-grotesk/wght.css';
import '@fontsource-variable/onest/wght.css';
import './styles/base.css';

export const createApp = ViteSSG(App, {
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash, top: 0, behavior: from.path === to.path ? 'smooth' : 'auto' };
    return { top: 0 };
  },
});
