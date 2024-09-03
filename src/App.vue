   <!-- src/App.vue -->

<template>
  <div id="app">
    <HeaderApp />
    <router-view></router-view>
    <FooterApp />
  </div>
</template>

<script>
import HeaderApp from './components/HeaderApp.vue';
import FooterApp from './components/FooterApp.vue';

export default {
  name: 'App',
  components: {
    HeaderApp,
    FooterApp
  }
}
</script>

<style>
:root {
  --color-background: #ffffff;
  --color-text: #333333;
  --color-header: #f8f9fa;
}

body.dark-theme {
  --color-background: #121212;
  --color-text: #f1f1f1;
  --color-header: #333333;
}

body {
  background-color: var(--color-background);
  color: var(--color-text);
  transition: background-color 0.3s ease, color 0.3s ease;
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: var(--color-text);
  margin-top: 60px;
}
</style>