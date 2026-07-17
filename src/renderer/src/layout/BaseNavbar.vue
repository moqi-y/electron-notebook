<template>
    <el-col :span="4" class="navbar">
        <h5 class="mb-2">
            <img src="@assets/icon.png" alt="">
            小鹿记
        </h5>
        <el-menu active-text-color="#FF8C00" background-color="#eee" class="el-menu-vertical-demo"
            :default-active="activeIndex" text-color="#262626" @open="handleOpen" @close="handleClose">
            <!-- 使用 v-for 遍历菜单项 -->
            <template v-for="(item, index) in menuList" :key="String(index)">
                <!-- 如果有子菜单，使用 el-sub-menu -->
                <el-sub-menu v-if="item.children && item.children.length > 0" :index="String(index)">
                    <template #title>
                        <el-icon size="19">
                            <component :is="item.icon" />
                        </el-icon>
                        <span>{{ item.name }}</span>
                    </template>
                    <!-- 渲染子菜单项 -->
                    <el-menu-item v-for="(subItem, subIndex) in item.children" :key="String(subIndex)"
                        :index="`${index}-${subIndex}`" @click="handleMenuItemClick(subItem, 'books')">
                        <span>{{ subItem.name }}</span>
                    </el-menu-item>
                </el-sub-menu>

                <!-- 如果没有子菜单，直接使用 el-menu-item -->
                <el-menu-item v-else :index="index" @click="handleMenuItemClick(item, null)">
                    <el-icon size="19">
                        <component :is="item.icon" />
                    </el-icon>
                    <span>{{ item.name }}</span>
                </el-menu-item>
            </template>
        </el-menu>
    </el-col>
</template>

<script lang="ts" setup>
import { useTitle } from '@vueuse/core';
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
    Document,
    Menu as IconMenu,
} from '@element-plus/icons-vue'
import { MenuItem } from "../interface/navbar"

import { EpStar, EpNotebook } from 'vue-icons-plus/ep'
import { GrPin } from 'vue-icons-plus/gr'
import { useNavbarStore } from "@store/index"

const emit = defineEmits(['handleClickBook'])

let navbarStore = useNavbarStore()

const winTitle = useTitle();
winTitle.value = "工作台";
const router = useRouter()

const activeIndex = ref(0)

const menuList = ref<MenuItem[]>([
    {
        name: '笔记',
        icon: Document,
        path: '/',
    },
    {
        name: '小记',
        icon: GrPin,
        path: '/notes',
    },
    {
        name: '收藏',
        icon: EpStar,
        path: '/stars',
    },
    {
        name: '知识库',
        icon: EpNotebook,
        path: '/books',
        children: []
    }
])

watch(navbarStore, (newVal) => {
    menuList.value[3].children = navbarStore.knowledgeList
})

// 处理菜单项点击 - 路由跳转
const handleMenuItemClick = (item: MenuItem, type: any | null) => {
    winTitle.value = item.name == '笔记' ? '工作台' : item.name;
    emit('handleClickBook', [item, type])
    if (item.path) {
        router.push(item.path)
    }
}

// 处理子菜单展开
const handleOpen = (key: string, keyPath: string[]) => {
    console.log('展开:', key, keyPath)
}

// 处理子菜单关闭
const handleClose = (key: string, keyPath: string[]) => {
    console.log('关闭:', key, keyPath)
}

const loadKnowledgeList = async () => {
    let data = { name: 'getKnowledgeList', payload: {} }
    let res = await window.electron.ipcRenderer.invoke('call-main', data)
    if (res.data.status == "success") {
        navbarStore.knowledgeList = res.data.data
    }
}

onMounted(() => {
    loadKnowledgeList()
})

</script>

<style scoped>
.navbar {
    height: auto;
    overflow: hidden;
    background-color: #eee;
    user-select: none;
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
        margin-right: 10px;
    }
}

/* 自定义菜单样式 */
:deep(.el-menu) {
    border-right: none;
}

:deep(.el-menu-item) {
    height: 50px;
    line-height: 50px;
}

:deep(.el-menu-item:hover) {
    background-color: #d4d6d5 !important;
}

:deep(.el-menu-item.is-active) {
    background-color: #f5e6d3 !important;
    border-right: 3px solid #FF8C00;
}

:deep(.el-sub-menu .el-menu-item) {
    padding-left: 50px !important;
    height: 44px;
    line-height: 44px;
    font-size: 14px;
}

:deep(.el-sub-menu .el-menu-item:hover) {
    background-color: #d4d6d5 !important;
}

:deep(.el-sub-menu__title:hover) {
    background-color: #d4d6d5 !important;
}
</style>