<template>
    <div class="app-content">
        <BaseNavbar class="navbar" @handleClickBook="handleClick"></BaseNavbar>
        <router-view></router-view>
    </div>
</template>

<script setup lang="ts">
// App.vue 只负责布局：左导航 + 右路由出口
// 各页面自己决定里面放什么
import BaseNavbar from './layout/BaseNavbar.vue'

// handleClick 现在主要给 BaseNavbar 一个 "我点了菜单" 的回调，
// 当前各页面直接从路由读 id 即可
const handleClick = () => {
    /* no-op */
}
</script>

<style scoped>
.app-content {
    width: 100%;
    display: flex;
    flex-direction: row;
    justify-content: flex-start;
}

.navbar {
    width: auto;
    height: 100vh;
    flex-shrink: 0;
}
</style>
