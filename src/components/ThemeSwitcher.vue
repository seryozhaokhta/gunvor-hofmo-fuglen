<!-- src/components/ThemeSwitcher.vue -->

<template>
    <div id="theme-switcher" class="theme-switcher" @click="toggleTheme">
        <svg id="icon-moon" width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"
            :class="{ active: isDark }">
            <path fill-rule="evenodd" clip-rule="evenodd"
                d="M36 22.9492C34.309 23.4617 32.5151 23.7373 30.6567 23.7373C20.498 23.7373 12.2627 15.502 12.2627 5.34322C12.2627 3.4849 12.5383 1.69095 13.0508 0C5.49792 2.28921 0 9.30552 0 17.6059C0 27.7647 8.23529 36 18.394 36C26.6945 36 33.7108 30.502 36 22.9492Z"
                fill="#FFFFFF" />
        </svg>
        <svg id="icon-sun" width="37" height="37" viewBox="0 0 37 37" fill="none" xmlns="http://www.w3.org/2000/svg"
            :class="{ active: !isDark }">
            <path
                d="M36.7881 18.6059C36.7881 28.7647 28.5528 37 18.394 37C8.23529 37 0 28.7647 0 18.6059C0 8.4472 8.23529 0.211914 18.394 0.211914C28.5528 0.211914 36.7881 8.4472 36.7881 18.6059Z"
                fill="#FFFFFF" />
        </svg>
    </div>
</template>

<script>
export default {
    data() {
        return {
            isDark: localStorage.getItem('theme') === 'dark' || false,
        };
    },
    methods: {
        toggleTheme() {
            this.isDark = !this.isDark;
            this.applyTheme(this.isDark ? 'dark' : 'light');
        },
        applyTheme(theme) {
            const isDark = theme === 'dark';
            if (isDark) {
                document.body.classList.add('dark-theme');
            } else {
                document.body.classList.remove('dark-theme');
            }
            localStorage.setItem('theme', theme);
        },
    },
    mounted() {
        this.applyTheme(this.isDark ? 'dark' : 'light');
    },
};
</script>

<style scoped>
.theme-switcher {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 45px;
    height: 45px;
    cursor: pointer;
    border-radius: 12px;
    background-color: var(--color-header);
    transition: background-color 0.3s ease;
    overflow: hidden;
}

.theme-switcher:hover {
    background-color: #555;
}

.theme-switcher svg {
    position: absolute;
    opacity: 0;
    transform: translateX(-30px);
    transition: opacity 0.3s ease, transform 0.3s ease;
}

.theme-switcher svg.active {
    opacity: 1;
    transform: translateX(0);
}
</style>
