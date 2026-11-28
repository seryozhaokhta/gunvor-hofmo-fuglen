<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ui } from '../data/ui.js';
import { prefix, switchPath } from '../routes.js';

const props = defineProps({ lang: { type: String, required: true } });
const route = useRoute();
const t = computed(() => ui[props.lang]);
const pre = computed(() => prefix(props.lang));
const isHome = computed(() => route.name?.startsWith('home'));
</script>

<template>
  <header class="bar" :class="{ over: isHome }">
    <RouterLink :to="pre || '/'" class="brand">Gunvor Hofmo</RouterLink>
    <nav class="links">
      <RouterLink :to="{ path: pre || '/', hash: '#dikt' }">{{ t.poems }}</RouterLink>
      <RouterLink :to="`${pre}/hofmo`" active-class="on">{{ t.about }}</RouterLink>
    </nav>
    <div class="lang" role="group" aria-label="Språk / Язык">
      <RouterLink :to="switchPath(route.path, 'no')" :class="{ on: lang === 'no' }" hreflang="nb" :aria-current="lang === 'no' ? 'true' : null">No</RouterLink>
      <span aria-hidden="true">/</span>
      <RouterLink :to="switchPath(route.path, 'ru')" :class="{ on: lang === 'ru' }" hreflang="ru" :aria-current="lang === 'ru' ? 'true' : null">Ru</RouterLink>
    </div>
  </header>
</template>

<style scoped>
/* шапка по сетке: имя — колонки 1–4, разделы — с 7-й, язык — справа */
.bar {
  position: sticky; top: 0; z-index: 20;
  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter);
  align-items: center;
  height: calc(var(--header-h) + env(safe-area-inset-top)); padding: env(safe-area-inset-top) var(--gutter) 0;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-size: var(--fs-s);
  border-bottom: 1px solid var(--hair);
}
/* на обложке шапка лежит поверх картинки и не прилипает */
/* поверх птицы — режим «разница»: на бумаге текст тёмный, на тёмном крыле светлеет */
.bar.over { mix-blend-mode: difference; color: #fff; }
.bar.over .links a, .bar.over .lang, .bar.over .lang a { color: #fff; }
.bar.over .lang a:not(.on) { opacity: .55; }
.bar.over { position: absolute; left: 0; right: 0; background: none; backdrop-filter: none; -webkit-backdrop-filter: none; border-color: transparent; }
a { text-decoration: none; }
.brand { grid-column: 1 / 5; font-weight: 500; }
.links { grid-column: 7 / 11; display: flex; gap: 1.25rem; }
.lang { grid-column: 11 / 13; justify-self: end; display: flex; gap: .3rem; color: var(--muted); }
.links a, .lang a { color: var(--muted); transition: color .2s; }
.links a:hover, .lang a:hover, .links a.on, .lang a.on { color: var(--text); }

@media (max-width: 640px) {
  .brand { grid-column: 1 / 6; }
  .links { grid-column: 6 / 11; gap: .9rem; }
  .lang { grid-column: 11 / 13; }
}
</style>
