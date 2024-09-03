<!-- src/components/BackgroundApp.vue -->

<template>
  <div class="background">
    <canvas ref="canvas" :width="canvasSize" :height="canvasSize"></canvas>
  </div>
  <div class="text-content">
    <h1 class="title">{{ $t('title') }}</h1>
    <h2 class="collection-title">{{ $t('collectionTitle') }}</h2>
    <p class="author">{{ $t('author') }}</p>
    <p class="publication-date">{{ $t('publicationDate') }}</p>
    <p class="synopsis">{{ $t('synopsis') }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const canvas = ref(null);
const canvasSize = ref(600);

const drawCircle = () => {
  const ctx = canvas.value.getContext('2d');
  const centerX = canvasSize.value / 2;
  const centerY = canvasSize.value / 2;
  const outerRadius = canvasSize.value / 2;
  const innerRadius = outerRadius / 2;

  // Очистка канваса
  ctx.clearRect(0, 0, canvasSize.value, canvasSize.value);

  // Создание градиента
  const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, outerRadius);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0.7)');

  // Рисование внешнего круга
  ctx.beginPath();
  ctx.arc(centerX, centerY, outerRadius, 0, 2 * Math.PI);
  ctx.fillStyle = gradient;
  ctx.fill();

  // Вырезание внутреннего круга
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Применение размытия
  ctx.filter = 'blur(15px)';
  ctx.drawImage(canvas.value, 0, 0);
  ctx.filter = 'none';
};

const adjustCanvasSize = () => {
  canvasSize.value = window.innerWidth <= 768 ? 270 : 600;
};

onMounted(() => {
  adjustCanvasSize();
  drawCircle();
  window.addEventListener('resize', adjustCanvasSize);
});

onUnmounted(() => {
  window.removeEventListener('resize', adjustCanvasSize);
});

watch(canvasSize, drawCircle);
</script>

<style scoped>
.background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: var(--color-background);
}

.text-content {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: var(--color-text);
}

.title {
  font-size: 3rem;
  margin: 0.5rem 0;
  font-weight: bold;
}

.collection-title {
  font-size: 1.5rem;
  margin: 0.5rem 0;
}

.author,
.publication-date {
  font-size: 1rem;
  margin: 0.5rem 0;
}

.synopsis {
  font-size: 0.8rem;
  text-align: left;
}

@media (max-width: 768px) {
  .title {
    font-size: 1.5rem;
  }

  .collection-title {
    font-size: 1.25rem;
  }

  .author,
  .publication-date {
    font-size: 0.875rem;
  }
}
</style>