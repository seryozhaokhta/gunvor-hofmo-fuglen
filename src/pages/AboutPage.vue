<script setup>
import { computed } from 'vue';
import { useHead } from '@unhead/vue';
import FogImage from '../components/FogImage.vue';
import { bio, books, sources } from '../data/bio.js';
import portrait from '../assets/hofmo-portrait.webp';
import ruth from '../assets/ruth-gunvor.webp';
import { prefix } from '../routes.js';

const props = defineProps({ lang: { type: String, required: true } });
const b = computed(() => bio[props.lang]);
const pre = computed(() => prefix(props.lang));

useHead({ title: computed(() => b.value.title) });
</script>

<template>
  <article class="about">
    <header class="top">
      <p class="years meta">{{ b.years }}</p>
      <h1 class="h">{{ b.title }}</h1>
      <FogImage class="portrait" :src="portrait" :alt="b.title" eager />
      <p class="lead">{{ b.lead }}</p>
    </header>

    <section v-for="c in b.chapters" :key="c.h" class="row">
      <h2 class="label">{{ c.h }}</h2>
      <div class="text">
        <p v-for="(p, i) in c.p" :key="i">{{ p }}</p>
      </div>
      <FogImage v-if="c.photo" class="ruth" :src="ruth" :alt="b.photoCaption">{{ b.photoCaption }}</FogImage>
    </section>

    <section class="row">
      <h2 class="label">{{ b.booksTitle }}</h2>
      <ol class="books">
        <li v-for="[y, title] in books" :key="y + title" :class="{ hl: title === 'Fuglen', gap: y === 1971 }">
          <span class="y meta">{{ y }}</span>
          <RouterLink v-if="title === 'Fuglen'" :to="{ path: pre || '/', hash: '#dikt' }">{{ title }}</RouterLink>
          <span v-else>{{ title }}</span>
        </li>
      </ol>
    </section>

    <footer class="row src">
      <h2 class="label">{{ b.sourcesTitle }}</h2>
      <ul class="meta">
        <li v-for="[label, url] in sources" :key="url"><a :href="url" rel="noopener" target="_blank">{{ label }}</a></li>
      </ul>
    </footer>
  </article>
</template>

<style scoped>
.about { padding: 0 var(--gutter) max(3rem, env(safe-area-inset-bottom)); }
.top, .row { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter); }

.top { padding-top: clamp(1.5rem, 5vw, 4rem); row-gap: clamp(1.5rem, 4vw, 3rem); }
.years { grid-column: 1 / 4; margin: 0; color: var(--text); }
.h {
  grid-column: 4 / 13; grid-row: 1 / 3;
  margin: -.12em 0 0 -.04em;
  font-size: var(--fs-xl); font-weight: 430; letter-spacing: -.055em; line-height: .95;
}
.portrait { grid-column: 1 / 4; grid-row: 3; aspect-ratio: 780 / 1200; }
.lead { grid-column: 4 / 11; grid-row: 3; align-self: end; margin: 0; font-size: var(--fs-l); line-height: 1.2; letter-spacing: -.025em; }

/* раздел: метка слева, текст с 4-й колонки, как в стихах */
.row { border-top: 1px solid var(--line); margin-top: clamp(3rem, 8vw, 6rem); padding-top: .9rem; }
.label { grid-column: 1 / 4; margin: 0; font-size: var(--fs-m); font-weight: 500; letter-spacing: -.01em; }
.text { grid-column: 4 / 10; }
.text p { margin: 0 0 1em; line-height: 1.5; }
.ruth { grid-column: 10 / 13; grid-row: 1 / 3; aspect-ratio: 540 / 798; margin-bottom: 2.5rem; }

.books { grid-column: 4 / 10; list-style: none; margin: 0; padding: 0; }
.books li { display: grid; grid-template-columns: 4.5em 1fr; padding: .3rem 0; border-bottom: 1px solid var(--hair); }
.books li.gap { margin-top: 1.5rem; border-top: 1px solid var(--hair); }
.y { color: var(--muted); align-self: baseline; }
.books .hl { font-weight: 500; }

.src ul { grid-column: 4 / 13; list-style: none; padding: 0; margin: 0; line-height: 1.8; }
.src a { text-decoration: none; }
.src a:hover { color: var(--text); text-decoration: underline; }

@media (max-width: 760px) {
  .years { grid-column: 1 / -1; }
  .h { grid-column: 1 / -1; grid-row: 2; margin-top: 0; }
  .portrait { grid-column: 1 / 8; grid-row: 3; }
  .lead { grid-column: 1 / -1; grid-row: 4; }
  .label { grid-column: 1 / -1; margin-bottom: 1rem; }
  .text, .books, .src ul { grid-column: 1 / -1; }
  .ruth { grid-column: 1 / 9; grid-row: auto; }
}
</style>
