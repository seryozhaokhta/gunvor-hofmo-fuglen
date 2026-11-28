<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useHead } from '@unhead/vue';
import SiteHeader from './components/SiteHeader.vue';
import { ui } from './data/ui.js';

const route = useRoute();
const lang = computed(() => route.meta.lang || 'ru');
const t = computed(() => ui[lang.value]);

useHead({
  htmlAttrs: { lang: computed(() => t.value.htmlLang) },
  titleTemplate: (title) => (title ? `${title} — ${t.value.siteTitle}` : t.value.siteTitle),
});
</script>

<template>
  <a class="skip" href="#main">{{ t.skip }}</a>
  <SiteHeader :lang="lang" />
  <main id="main">
    <RouterView />
  </main>
</template>

<style>
.skip {
  position: absolute; left: .5rem; top: -3rem; z-index: 100;
  background: var(--text); color: var(--bg); padding: .4rem .8rem;
}
.skip:focus { top: .5rem; }
</style>
