<script setup>
// Картинка за матовым стеклом (или из точек). На сервере и без WebGL — обычный <img>.
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { createFog } from '../lib/fog.js';

const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
  mode: { type: String, default: 'fog' },      // fog | stipple
  fit: { type: String, default: 'cover' },     // cover | contain
  scrollFog: { type: Boolean, default: false }, // при прокрутке картинка уходит в туман
  frames: { type: Array, default: () => [1, 1, 1] },   // атлас кадров: колонки, строки, число кадров
});

const box = ref(null);
const canvas = ref(null);
const live = ref(false);
let fx = null, io = null, onScroll = null, onVis = null;

function paper() {
  const c = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#dedede';
  const n = parseInt(c.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

onMounted(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = new Image();
  img.src = props.src;
  img.onload = () => {
    if (!canvas.value) return;
    try { const [cols, rows, count] = props.frames;
    fx = createFog(canvas.value, img, { mode: props.mode, fit: props.fit, bg: paper(), reduced, cols, rows, count }); } catch (e) { console.warn(e); fx = null; }
    if (!fx) return;
    live.value = true;
    io = new IntersectionObserver(([en]) => {
      fx.show(en.intersectionRatio > 0.3);
      if (en.isIntersecting) fx.play(); else fx.pause();
    }, { threshold: [0, 0.3, 0.6] });
    io.observe(box.value);
    if (props.scrollFog) {
      let lastY = window.scrollY;
      // прокрутка тоже машет крыльями — на телефоне это главный способ
      onScroll = () => { fx.fog(window.scrollY / window.innerHeight); fx.flap(window.scrollY - lastY); lastY = window.scrollY; };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    onVis = () => { if (document.hidden) fx.pause(); };
    document.addEventListener('visibilitychange', onVis);
  };
});

onBeforeUnmount(() => {
  io?.disconnect();
  if (onScroll) window.removeEventListener('scroll', onScroll);
  if (onVis) document.removeEventListener('visibilitychange', onVis);
  fx?.destroy();
});
</script>

<template>
  <figure ref="box" class="fog">
    <!-- у атласа кадров заглушки нет: целиком он показал бы всю раскадровку -->
    <img v-if="frames[2] === 1" :src="src" :alt="alt" :class="[fit, { hide: live }]" />
    <canvas ref="canvas" aria-hidden="true" :class="{ show: live }"></canvas>
    <figcaption v-if="$slots.default"><slot /></figcaption>
  </figure>
</template>

<style scoped>
.fog { position: relative; margin: 0; background: var(--paper); }
img, canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
img { object-fit: cover; filter: grayscale(1) blur(6px); transition: opacity 1s; }
img.contain { object-fit: contain; filter: grayscale(1); mix-blend-mode: multiply; }
img.hide { opacity: 0; }
canvas { opacity: 0; transition: opacity 1.2s; touch-action: pan-y; cursor: crosshair; }
canvas.show { opacity: 1; }
figcaption {
  position: absolute; left: 0; top: calc(100% + .5rem);
  font-size: var(--fs-s); color: var(--muted);
}
</style>
