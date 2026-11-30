<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useHead } from '@unhead/vue';
import SiteHeader from './components/SiteHeader.vue';
import { ui } from './data/ui.js';
import fontLatin from '@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2?url';
import fontCyr from '@fontsource-variable/onest/files/onest-cyrillic-wght-normal.woff2?url';

const SITE = 'https://gunvor-hofmo-fuglen.vercel.app';
const route = useRoute();
const lang = computed(() => route.meta.lang || 'ru');
const t = computed(() => ui[lang.value]);

useHead({
  // оба шрифта — сразу, вместе со страницей
  link: [
    { rel: 'preload', as: 'font', type: 'font/woff2', href: fontLatin, crossorigin: '' },
    { rel: 'preload', as: 'font', type: 'font/woff2', href: fontCyr, crossorigin: '' },
  ],
  htmlAttrs: { lang: computed(() => t.value.htmlLang) },
  titleTemplate: (title) => (title ? `${title} — ${t.value.siteTitle}` : t.value.siteTitle),
  // превью ссылки в мессенджерах и соцсетях
  meta: [
    { name: 'description', content: computed(() => t.value.description) },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: computed(() => t.value.siteTitle) },
    { property: 'og:title', content: computed(() => t.value.siteTitle) },
    { property: 'og:description', content: computed(() => t.value.description) },
    { property: 'og:url', content: computed(() => SITE + route.path) },
    { property: 'og:image', content: `${SITE}/og.jpg` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:locale', content: computed(() => (lang.value === 'ru' ? 'ru_RU' : 'nb_NO')) },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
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
