<template>
    <el-col :span="4" class="navbar">
        <h5 class="mb-2">
            <img src="@assets/icon.png" alt="">
            小鹿记
        </h5>
        <el-menu active-text-color="#FF8C00" background-color="#eee" class="el-menu-vertical-demo"
            :default-active="activeIndex" text-color="#262626" @open="handleOpen" @close="handleClose">
            <template v-for="(item, index) in menuList" :key="String(index)">
                <el-sub-menu v-if="item.children && item.children.length > 0" :index="String(index)">
                    <template #title>
                        <el-icon size="19">
                            <component :is="item.icon" />
                        </el-icon>
                        <span>{{ item.name }}</span>
                    </template>
                    <el-menu-item v-for="(subItem, subIndex) in item.children" :key="String(subIndex)"
                        :index="`${index}-${subIndex}`" @click="handleMenuItemClick(subItem, 'books')">
                        <span>{{ subItem.name }}</span>
                    </el-menu-item>
                </el-sub-menu>

                <el-menu-item v-else :index="String(index)" @click="handleMenuItemClick(item, null)">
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
import { useTitle } from '@vueuse/core'
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Document } from '@element-plus/icons-vue'
import { EpStar, EpNotebook } from 'vue-icons-plus/ep'
import { GrPin } from 'vue-icons-plus/gr'

import { useNavbarStore, type NavbarMenuItem } from '@store/index'
import { api } from '../utils/ipc'

const emit = defineEmits(['handleClickBook'])

const navbarStore = useNavbarStore()

const winTitle = useTitle()
winTitle.value = '工作台'
const router = useRouter()
const activeIndex = ref('0')

const menuList = ref<NavbarMenuItem[]>([
    { name: '笔记', icon: Document, path: '/' },
    { name: '小记', icon: GrPin, path: '/notes' },
    { name: '收藏', icon: EpStar, path: '/stars' },
    { name: '知识库', icon: EpNotebook, path: '/books', children: [] },
])

// 同步 store 里的知识库列表到菜单的"知识库"子项
watch(
    () => navbarStore.knowledgeList,
    (newList) => {
        if (menuList.value[3]) {
            menuList.value[3].children = newList
        }
    },
    { immediate: true, deep: true }
)

const handleMenuItemClick = (item: NavbarMenuItem, type: string | null) => {
    winTitle.value = item.name === '笔记' ? '工作台' : item.name
    emit('handleClickBook', [item, type])
    if (item.path) router.push(item.path)
}

const handleOpen = (key: string) => console.log('展开:', key)
const handleClose = (key: string) => console.log('关闭:', key)

const loadKnowledgeList = async () => {
    const res = await api.getKnowledgeList()
    if (res.ok) {
        navbarStore.setKnowledgeList(
            res.data.map((k) => ({
                id: k.id,
                name: k.name,
                path: `/books/${k.id}`, // 直接跳到知识库详情
            }))
        )
    } else {
        console.error('加载知识库失败:', res.message)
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
}

.mb-2 img {
    width: 40px;
    height: 40px;
    margin-right: 10px;
}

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
