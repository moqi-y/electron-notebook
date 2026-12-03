<template>
    <div class="app-shell">
        <BaseNavbar class="navbar" />
        <main class="app-main">
            <router-view />
        </main>
    </div>
</template>

<script setup lang="ts">
import BaseNavbar from './layout/BaseNavbar.vue'
</script>

<style scoped>
.app-shell {
    display: flex;
    height: 100vh;
    overflow: hidden;
    background: var(--bg-app);
}

.navbar {
    flex-shrink: 0;
}

.app-main {
    flex: 1;
    min-width: 0;
    height: 100vh;
    overflow: hidden;
}
</style>
