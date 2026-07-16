<template>
    <div class="box">
        <el-icon size="24" color="#a1b3ff">
            <GrBook />
        </el-icon>
        <div class="title">
            <div>新建知识库</div>
            <div class="sub-title">使用知识库整理知识</div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { GrBook } from 'vue-icons-plus/gr'


</script>

<style scoped>
.box {
    width: 200px;
    height: 60px;
    border: 1px solid #ccc;
    border-radius: 5px;
    display: flex;
    justify-content: space-around;
    align-items: center;
    user-select: none;
    cursor: pointer;
}

.title {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: flex-start;
    font-size: 14px;
    color: #1f1f1f;
}

.sub-title {
    font-size: 12px;
    color: #0d0d0d;
    opacity: 0.7;
}
</style>