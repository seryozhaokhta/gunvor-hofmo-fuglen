<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useHead } from '@unhead/vue';
import { ui } from '../data/ui.js';

const route = useRoute();
const lang = computed(() => (route.path.startsWith('/no') ? 'no' : 'ru'));
const t = computed(() => ui[lang.value]);
useHead({ title: computed(() => t.value.notFound) });
</script>

<template>
  <section class="nf">
    <h1 class="big">404</h1>
    <p>{{ t.notFound }}. <RouterLink :to="lang === 'no' ? '/no' : '/'">{{ t.home }}</RouterLink></p>
  </section>
</template>

<style scoped>
.nf { padding: clamp(2rem, 8vw, 6rem) var(--gutter); }
.big { margin: 0; font-size: clamp(6rem, 30vw, 26rem); font-weight: 430; letter-spacing: -.07em; line-height: .85; }
p { font-size: 1.2rem; }
</style>
