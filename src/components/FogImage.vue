<script setup>
// Картинка за матовым стеклом (или из точек).
// Загрузка — сама часть эффекта: сразу видна крошечная размытая заглушка (вшита в страницу),
// потом подгружается картинка, и птица сгущается из тумана. Без WebGL атлас крутится покадрово.
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { createFog } from '../lib/fog.js';

const props = defineProps({
  src: { type: String, required: true },
  srcSmall: { type: String, default: '' },     // лёгкая версия для узких экранов
  placeholder: { type: String, default: '' },  // крошечный первый кадр, виден мгновенно
  alt: { type: String, default: '' },
  mode: { type: String, default: 'fog' },      // fog | stipple
  fit: { type: String, default: 'cover' },     // cover | contain
  scrollFog: { type: Boolean, default: false }, // при прокрутке картинка уходит в туман
  frames: { type: Array, default: () => [1, 1, 1] },   // атлас кадров: колонки, строки, число кадров
  eager: { type: Boolean, default: false },    // грузить сразу (обложка), а не когда долистали
  video: { type: Boolean, default: false },    // src — зацикленное видео (mp4), а не картинка
});

const box = ref(null);
const canvas = ref(null);
const live = ref(false);
const flip = ref(-1);   // номер кадра в запасном режиме без WebGL
const url = ref('');
const vid = ref(null);
const vidShow = ref(false); // видео без WebGL — показываем его само
let fx = null, io = null, lazy = null, onScroll = null, onVis = null, timer = 0;

function paper() {
  const c = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#dedede';
  const n = parseInt(c.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function start() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = props.srcSmall && matchMedia('(max-width: 760px)').matches;
  url.value = small ? props.srcSmall : props.src;
  let img;
  const ready = (fn) => {
    if (props.video) {
      img = vid.value;
      if (reduced) img.pause(); else img.play().catch(() => {});
      if (img.readyState >= 2) fn(); else img.addEventListener('loadeddata', fn, { once: true });
    } else {
      img = new Image();
      img.decoding = 'async';
      img.src = url.value;
      img.onload = async () => { try { await img.decode(); } catch (e) { /* уже готово */ } fn(); };
    }
  };
  ready(() => {
    if (!canvas.value) return;
    // ?nogl в адресе — проверить запасной режим без WebGL
    if (!location.search.includes('nogl')) {
      try {
        const [cols, rows, count] = props.frames;
        fx = createFog(canvas.value, img, { mode: props.mode, fit: props.fit, bg: paper(), reduced, cols, rows, count });
      } catch (e) { console.warn(e); fx = null; }
    }
    if (!fx) {
      if (props.video) { vidShow.value = true; img.playbackRate = 0.5; return; }
      if (props.frames[2] > 1) {
        flip.value = 0;
        if (!reduced) timer = setInterval(() => { flip.value = (flip.value + 1) % props.frames[2]; }, 140);
      }
      return;
    }
    live.value = true;
    io = new IntersectionObserver(([en]) => {
      fx.show(en.intersectionRatio > 0.3);
      if (en.isIntersecting) fx.play(); else fx.pause();
      // видео за экраном не декодируем
      if (props.video && !reduced) { if (en.isIntersecting) img.play().catch(() => {}); else img.pause(); }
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
  });
}

onMounted(() => {
  if (props.eager) return start();
  // всё, что ниже первого экрана, грузим, только когда до него почти долистали
  lazy = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    lazy.disconnect(); lazy = null;
    start();
  }, { rootMargin: '600px 0px' });
  lazy.observe(box.value);
});

onBeforeUnmount(() => {
  lazy?.disconnect();
  io?.disconnect();
  if (onScroll) window.removeEventListener('scroll', onScroll);
  if (onVis) document.removeEventListener('visibilitychange', onVis);
  fx?.destroy();
  clearInterval(timer);
});
</script>

<template>
  <figure ref="box" class="fog">
    <!-- заглушка: первый кадр в 48 пикселей, размытый — птица видна с первой отрисовки -->
    <div v-if="placeholder" class="ph" :class="[video ? 'full' : 'sq', { hide: live || flip >= 0 || vidShow }]" :style="{ backgroundImage: `url(${placeholder})` }"></div>
    <!-- одиночная картинка без WebGL; у атласа такой нет — целиком он показал бы всю раскадровку -->
    <img v-if="frames[2] === 1" :src="src" :alt="alt" loading="lazy" decoding="async" :class="[fit, { hide: live }]" />
    <div v-if="flip >= 0" class="sq flip" :style="{
      backgroundImage: `url(${url})`,
      backgroundSize: `${frames[0] * 100}% ${frames[1] * 100}%`,
      backgroundPosition: `${(flip % frames[0]) / (frames[0] - 1) * 100}% ${Math.floor(flip / frames[0]) / Math.max(1, frames[1] - 1) * 100}%`,
    }"></div>
    <video v-if="video" ref="vid" class="vid" :class="{ show: vidShow }" muted loop playsinline autoplay preload="auto" aria-hidden="true" disablepictureinpicture>
      <source v-if="srcSmall" :src="srcSmall" media="(max-width: 760px)" type="video/mp4" />
      <source :src="src" type="video/mp4" />
    </video>
    <canvas ref="canvas" aria-hidden="true" :class="{ show: live }"></canvas>
    <figcaption v-if="$slots.default"><slot /></figcaption>
  </figure>
</template>

<style scoped>
.fog { position: relative; margin: 0; background: var(--paper); overflow: hidden; }
img, canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
img { object-fit: cover; filter: grayscale(1) blur(6px); transition: opacity 1s; }
img.contain { object-fit: contain; filter: grayscale(1); mix-blend-mode: multiply; }
img.hide { opacity: 0; }
canvas { opacity: 0; transition: opacity .5s; touch-action: pan-y; }
canvas.show { opacity: 1; }
/* квадрат кадра, крупно и со сдвигом — как в шейдере */
.sq {
  position: absolute; left: 44%; top: 50%;
  width: max(156vw, 156svh); aspect-ratio: 1;
  transform: translate(-50%, -50%);
  mix-blend-mode: multiply;
  background-size: cover;
}
@media (max-aspect-ratio: 1/1) { .sq { width: 160vw; } }
.vid { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; mix-blend-mode: multiply; filter: blur(2px) contrast(1.05); transition: opacity .6s; pointer-events: none; }
.vid.show { opacity: 1; }
.ph { filter: blur(18px); opacity: .9; transition: opacity .8s; }
.ph.hide { opacity: 0; }
.ph.full { position: absolute; inset: 0; background-size: cover; background-position: center; mix-blend-mode: multiply; }
.flip { filter: blur(3px) contrast(1.05); }
figcaption {
  position: absolute; left: 0; top: calc(100% + .5rem);
  font-size: var(--fs-s); color: var(--muted);
}
</style>
