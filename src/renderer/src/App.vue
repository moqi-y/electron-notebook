<template>
  <div class="app-content">
    <BaseNavbar class="navbar"></BaseNavbar>
    <router-view></router-view>
  </div>
</template>

<script setup lang="ts">
import BaseNavbar from './layout/BaseNavbar.vue';


</script>

<style scoped>
.app-content{
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
}
.navbar{
  margin-right: 30px;
}
</style>