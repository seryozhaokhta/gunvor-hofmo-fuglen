<script setup>
import { computed } from 'vue';
import { useHead } from '@unhead/vue';
import FogImage from '../components/FogImage.vue';
import petrel from '../assets/petrel-atlas.webp';
import petrelSmall from '../assets/petrel-atlas-s.webp';
import petrelTiny from '../assets/petrel-tiny.webp';
import birdStipple from '../assets/bird-stipple.webp';
import poems from '../data/poems.json';
import { ui } from '../data/ui.js';
import { prefix } from '../routes.js';

const props = defineProps({ lang: { type: String, required: true } });
const t = computed(() => ui[props.lang]);
const pre = computed(() => prefix(props.lang));
// в содержании рядом с названием — первая строка стихотворения
const list = computed(() => poems.map((p) => ({ id: p.id, title: p[props.lang].title, first: p[props.lang].text.find((l) => l.trim()) })));

// атлас начинает качаться вместе со страницей, а не после JS; телефону — лёгкий
useHead({
  title: '',
  link: [
    { rel: 'preload', as: 'image', href: petrel, media: '(min-width: 761px)', fetchpriority: 'high' },
    { rel: 'preload', as: 'image', href: petrelSmall, media: '(max-width: 760px)', fetchpriority: 'high' },
  ],
});
</script>

<template>
  <section class="cover">
    <FogImage class="cover-img" :src="petrel" :src-small="petrelSmall" :placeholder="petrelTiny" :frames="[4, 2, 8]" fit="contain" alt="" scroll-fog eager />
    <div class="cover-grid">
      <p class="c-year meta">1990</p>
      <p class="c-pub meta">{{ t.sub }}</p>
      <a href="#dikt" class="c-down meta">{{ t.count }} ↓</a>
      <h1 class="c-title">{{ t.cover }}</h1>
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

  <section class="away" aria-hidden="true">
    <FogImage class="away-img" :src="birdStipple" mode="stipple" fit="contain" />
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
  /* слово во всю ширину сетки (ширина «Fuglen» и «Птица» ≈ 2.67 кегля), но не выше 60% экрана */
  font-size: min(calc((100vw - var(--gutter) * 2) / 2.72), 60svh);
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

.away { padding: 0 var(--gutter); }
.away-img { height: min(110vw, 92svh); }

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
