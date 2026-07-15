<template>
    <el-col :span="4" class="navbar">
        <h5 class="mb-2">
            <img src="@assets/icon.png" alt="">
            小鹿记
        </h5>
        <el-menu active-text-color="#FF8C00" background-color="#e7e9e8" class="el-menu-vertical-demo" default-active="2"
            text-color="#262626" @open="handleOpen" @close="handleClose">
            <el-menu-item index="1">
                <template #title>
                    <el-icon>
                        <EpList />
                    </el-icon>
                    <span>开始</span>
                </template>
            </el-menu-item>
            <el-menu-item index="2">
                <el-icon>
                    <document />
                </el-icon>
                <span>小记</span>
            </el-menu-item>
            <el-menu-item index="3">
                <el-icon>
                    <EpStar />
                </el-icon>
                <span>收藏</span>
            </el-menu-item>
            <el-sub-menu index="4">
                <template #title>
                    <el-icon>
                        <EpNotebook />
                    </el-icon>
                    <span>知识库</span>
                </template>
                <el-menu-item index="4-1">默认知识库</el-menu-item>
                <el-menu-item index="4-2">自定义知识库</el-menu-item>
            </el-sub-menu>
        </el-menu>
    </el-col>
</template>

<script lang="ts" setup>
import {
    Document,
    Menu as IconMenu,
    Location,
} from '@element-plus/icons-vue'

import { EpList, EpStar, EpNotebook } from 'vue-icons-plus/ep'

const handleOpen = (key: string, keyPath: string[]) => {
    console.log(key, keyPath)
}
const handleClose = (key: string, keyPath: string[]) => {
    console.log(key, keyPath)
}
</script>

<style scoped>
.navbar {
    height: 100vh;
    overflow: hidden;
    background-color: #e7e9e8;
}

.mb-2 {
    margin: 0;
    padding: 20px 0 20px 20px;
    font-size: 22px;
    width: 100%;
    display: flex;
    justify-content: flex-start;
    align-items: center;

    img {
        width: 40px;
        height: 40px;
    }
}
</style>