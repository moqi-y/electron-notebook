<template>
  <div class="app-content">
    <BaseNavbar class="navbar" @handleClickBook="handleClick"></BaseNavbar>
    <DocumentMenu v-if="showDocMenu"></DocumentMenu>
    <router-view></router-view>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseNavbar from './layout/BaseNavbar.vue';
import DocumentMenu from '@components/DocumentMenu.vue';

const showDocMenu = ref(false)

const handleClick = (arr) => {
  if (arr[1] && arr[1] == 'books') {
    showDocMenu.value = true;
  }
  else {
    showDocMenu.value = false;
  }
}
</script>

<style scoped>
.app-content {
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
}

.navbar{
  width: 100%;
  height: 100vh;
}
</style>