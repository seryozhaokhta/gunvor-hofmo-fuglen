<script setup>
import { computed } from 'vue';
import { useHead } from '@unhead/vue';
import poems from '../data/poems.json';
import { ui } from '../data/ui.js';
import { prefix } from '../routes.js';
import NotFound from './NotFound.vue';

const props = defineProps({ lang: { type: String, required: true }, id: { type: Number, required: true } });
const t = computed(() => ui[props.lang]);
const pre = computed(() => prefix(props.lang));
const idx = computed(() => poems.findIndex((p) => p.id === props.id));
const poem = computed(() => poems[idx.value]?.[props.lang]);
const prev = computed(() => poems[idx.value - 1]);
const next = computed(() => poems[idx.value + 1]);

// строфы: пустая строка в данных — разрыв
const stanzas = computed(() => {
  const out = [[]];
  for (const l of poem.value?.text || []) {
    if (l === '') { if (out.at(-1).length) out.push([]); } else out.at(-1).push(l);
  }
  return out.filter((s) => s.length);
});

useHead({
  title: computed(() => poem.value?.title || ''),
  // в превью ссылки — первые строки стихотворения
  meta: [
    { name: 'description', content: computed(() => (poem.value?.text || []).filter((l) => l.trim()).slice(0, 3).join(' / ')) },
    { property: 'og:title', content: computed(() => poem.value?.title || '') },
    { property: 'og:description', content: computed(() => (poem.value?.text || []).filter((l) => l.trim()).slice(0, 3).join(' / ')) },
  ],
});
</script>

<template>
  <NotFound v-if="!poem" />
  <article v-else :key="`${lang}-${id}`" class="poem">
    <p class="num meta">{{ id }}&thinsp;/&thinsp;{{ poems.length }}</p>
    <p class="src meta">Fuglen, 1990</p>
    <h1 class="head">{{ poem.title }}</h1>
    <div class="body">
      <p v-for="(s, si) in stanzas" :key="si" class="stanza">
        <span v-for="(l, li) in s" :key="li" class="ln" :style="{ '--i': si * 6 + li }">{{ l }}</span>
      </p>
    </div>

    <nav class="pager meta">
      <RouterLink v-if="prev" :to="`${pre}/${prev.id}`" class="pg prev">
        <span>← {{ t.prev }}</span>
        <span class="pt">{{ prev[lang].title }}</span>
      </RouterLink>
      <RouterLink v-else :to="{ path: pre || '/', hash: '#dikt' }" class="pg prev"><span>← {{ t.all }}</span></RouterLink>
      <RouterLink :to="{ path: pre || '/', hash: '#dikt' }" class="pg mid"><span>{{ t.all }}</span></RouterLink>
      <RouterLink v-if="next" :to="`${pre}/${next.id}`" class="pg next">
        <span>{{ t.next }} →</span>
        <span class="pt">{{ next[lang].title }}</span>
      </RouterLink>
      <RouterLink v-else :to="{ path: pre || '/', hash: '#dikt' }" class="pg next"><span>{{ t.all }} →</span></RouterLink>
    </nav>
  </article>
</template>

<style scoped>
/* сетка 12 колонок: служебное — слева, стихотворение — с 4-й колонки */
.poem {
  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter);
  grid-template-rows: auto auto auto 1fr;
  min-height: calc(100svh - var(--header-h));
  padding: clamp(1.5rem, 5vw, 4rem) var(--gutter) 0;
}
.num { grid-column: 1 / 4; grid-row: 1; margin: 0; color: var(--text); }
.src { grid-column: 4 / 13; grid-row: 1; margin: 0; }
.head {
  grid-column: 4 / 13; grid-row: 2;
  margin: clamp(1.5rem, 4vw, 3.5rem) 0 0 -.04em;
  font-size: var(--fs-xl);
  font-weight: 430;
  letter-spacing: -.055em;
  line-height: .95;
  overflow-wrap: break-word;
  hyphens: auto;
}
.body {
  grid-column: 4 / 11; grid-row: 3;
  margin-top: clamp(2.5rem, 6vw, 5rem);
  padding-bottom: clamp(4rem, 10vw, 8rem);
  font-size: var(--fs-l);
  line-height: 1.3;
  letter-spacing: -.02em;
  font-weight: 400;
}
.stanza { margin: 0 0 1.3em; }
.ln {
  display: block;
  white-space: pre-wrap;
  animation: in .7s var(--ease) both;
  animation-delay: calc(var(--i) * 35ms + 80ms);
}
@keyframes in { from { opacity: 0; transform: translateY(.25em); } }

.pager {
  grid-column: 1 / -1; grid-row: 4; align-self: end;
  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter);
  border-top: 1px solid var(--line);
  padding: .9rem 0 max(1.25rem, env(safe-area-inset-bottom));
}
.pg { display: flex; flex-direction: column; gap: .2rem; text-decoration: none; color: var(--muted); transition: color .2s; }
.pg:hover { color: var(--text); }
.prev { grid-column: 1 / 4; }
.mid { grid-column: 4 / 10; }
.next { grid-column: 10 / 13; text-align: right; align-items: flex-end; }
.pt { color: var(--text); font-size: var(--fs-m); letter-spacing: -.01em; }

@media (max-width: 760px) {
  .num { grid-column: 1 / 5; }
  .src { grid-column: 5 / 13; text-align: right; }
  .head, .body { grid-column: 1 / -1; }
  .mid { display: none; }
  .prev { grid-column: 1 / 7; }
  .next { grid-column: 7 / 13; }
}
</style>
