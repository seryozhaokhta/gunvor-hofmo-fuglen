<script setup>
import { computed } from 'vue';
import { useHead } from '@unhead/vue';
import FogImage from '../components/FogImage.vue';
import petrelTiny from '../assets/petrel-video-tiny.webp';
// видео лежит в public/video: один взмах качурки, петля 5 с; телефону — облегчённое
import poems from '../data/poems.json';
import { ui } from '../data/ui.js';
import { prefix } from '../routes.js';

const props = defineProps({ lang: { type: String, required: true } });
const t = computed(() => ui[props.lang]);
const pre = computed(() => prefix(props.lang));
// ручной кернинг заглавного слова: просветы между контурами букв выровнены на глаз
// (замерено по контурам; «т» отцентрована между «П» и «и», дыра «и–ц» закрыта)
const KERN = {
  'Птица': [-0.007, 0.007, -0.055, 0, 0],
  'Fuglen': [-0.023, -0.009, -0.014, 0.024, -0.032, 0],
};
// ширина слова по контурам букв после кернинга, в кеглях: слово встаёт ровно во всю ширину сетки
const WIDTH = { 'Птица': 2.468, 'Fuglen': 2.574 };
const letters = computed(() => {
  const w = t.value.cover;
  const k = KERN[w] || [];
  return [...w].map((c, i) => ({ c, k: k[i] || 0 }));
});
// в содержании рядом с названием — первая строка стихотворения
const list = computed(() => poems.map((p) => ({ id: p.id, title: p[props.lang].title, first: p[props.lang].text.find((l) => l.trim()) })));

useHead({ title: '' });
</script>

<template>
  <section class="cover">
    <FogImage class="cover-img" src="/video/petrel.mp4" src-small="/video/petrel-s.mp4" :placeholder="petrelTiny" video scroll-fog eager />
    <div class="cover-grid">
      <p class="c-year meta">1990</p>
      <p class="c-pub meta">{{ t.sub }}</p>
      <a href="#dikt" class="c-down meta">{{ t.count }} ↓</a>
      <h1 class="c-title" :aria-label="t.cover" :style="{ fontSize: `min(calc(100cqw / ${WIDTH[t.cover] || 2.6}), 60svh)` }"><span v-for="(ch, i) in letters" :key="i" aria-hidden="true" :style="{ marginRight: `${ch.k}em` }">{{ ch.c }}</span></h1>
    </div>
  </section>

  <section id="dikt" class="toc" :aria-label="t.poems">
    <h2 class="toc-head meta">{{ t.contents }}</h2>
    <ol>
      <li v-for="p in list" :key="p.id">
        <RouterLink :to="`${pre}/${p.id}`">
          <span class="n meta">{{ p.id }}</span>
          <span class="tt">{{ p.title }}</span>
          <span class="first meta">{{ p.first }}</span>
        </RouterLink>
      </li>
    </ol>
  </section>

  <footer class="end meta">
    <RouterLink :to="`${pre}/hofmo`">{{ t.author }}, 1921–1995</RouterLink>
    <span>Fuglen. Gyldendal, Oslo 1990</span>
  </footer>
</template>

<style scoped>
.cover { position: relative; height: 100svh; min-height: 32rem; overflow: hidden; background: var(--paper); }
/* селектор сильнее, чем .fog { position: relative } у компонента: в сборке порядок CSS другой */
.cover > .cover-img { position: absolute; inset: 0; }

/* та же 12-колоночная сетка, что у шапки */
.cover-grid {
  position: absolute; inset: 0;
  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: 1fr auto auto;
  column-gap: var(--gutter);
  padding: 0 var(--gutter) max(calc(var(--gutter) * .6), env(safe-area-inset-bottom));
  pointer-events: none;
  /* ширина сетки без полосы прокрутки — для кегля заглавного слова */
  container-type: inline-size;
  /* текст обложки читается и на бумаге, и на тёмном крыле */
  mix-blend-mode: difference;
  color: #fff;
}
.cover-grid .meta { color: #fff; margin: 0 0 clamp(1.5rem, 4vh, 3rem); grid-row: 2; align-self: end; }
.c-year { grid-column: 1 / 4; }
.c-pub { grid-column: 7 / 11; max-width: 20rem; }
.c-down { grid-column: 11 / 13; justify-self: end; pointer-events: auto; text-decoration: none; }
.c-title {
  grid-column: 1 / -1; grid-row: 3;
  margin: 0 0 0 -.078em; /* левый край буквы — по линии сетки, как «1990» */
  font-weight: 420;
  letter-spacing: -.07em;
  line-height: 1;
  margin-top: -.18em; /* высота строки 1, чтобы не резать хвосты у «g» и «ц» */
  white-space: nowrap;
}

.toc { padding: clamp(4rem, 10vw, 9rem) var(--gutter) clamp(3rem, 8vw, 7rem); scroll-margin-top: 0; }
.toc-head { margin: 0; padding-bottom: .5rem; border-bottom: 1px solid var(--line); font-weight: 400; color: var(--text); }
ol { list-style: none; margin: 0; padding: 0; }
li { border-bottom: 1px solid var(--hair); }
li a {
  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter);
  align-items: baseline;
  padding: .55rem 0 .65rem;
  text-decoration: none;
}
.n { grid-column: 1 / 2; }
.tt {
  grid-column: 2 / 8;
  font-size: var(--fs-l);
  font-weight: 450;
  letter-spacing: -.03em;
  line-height: 1.1;
  transition: transform .5s var(--ease);
}
.first { grid-column: 8 / 13; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .3s; }
li a:hover .tt { transform: translateX(.4rem); }
li a:hover .first, li a:hover .n { color: var(--text); }


.end {
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: .4rem 2rem;
  margin: 0 var(--gutter);
  padding: 1rem 0 max(1.25rem, env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
}
.end a { text-decoration: none; }
.end a:hover { color: var(--text); }

@media (max-width: 640px) {
  .c-year { grid-column: 1 / 4; }
  .c-pub { grid-column: 4 / 13; }
  .c-down { display: none; }
  .n { grid-column: 1 / 3; }
  .tt { grid-column: 3 / 13; }
  .first { display: none; }
}
</style>
