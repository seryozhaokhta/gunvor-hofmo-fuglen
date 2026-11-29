<script setup>
// Закрома: эффекты, которые сняты с сайта, но могут пригодиться. Страница нигде не связана
// ссылками и закрыта от поисковиков; открыть — /lab.
import { useHead } from '@unhead/vue';
import FogImage from '../components/FogImage.vue';
import birdStipple from '../assets/bird-stipple.webp';

useHead({ title: 'Закрома', meta: [{ name: 'robots', content: 'noindex, nofollow' }] });
</script>

<template>
  <section class="lab">
    <p class="meta">Птица из точек — под курсором точки разлетаются, как перья</p>
    <FogImage class="stipple" :src="birdStipple" mode="stipple" fit="contain" eager />
  </section>
</template>

<style scoped>
.lab { padding: 1.5rem var(--gutter) 3rem; }
.stipple { height: min(110vw, 88svh); margin-top: 1rem; }
</style>
