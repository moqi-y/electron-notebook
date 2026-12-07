<template>
    <aside class="sidebar">
        <div class="brand">
            <img src="@assets/icon.png" alt="" />
            <div>
                <div class="brand-name">小鹿记</div>
                <div class="brand-sub">本地笔记</div>
            </div>
        </div>
        <el-menu
            :key="menuKey"
            class="side-menu"
            :default-active="activeIndex"
            :default-openeds="openedMenus"
            background-color="transparent"
        >
            <template v-for="(item, index) in menuList" :key="item.path">
                <el-sub-menu v-if="item.children" :index="String(index)">
                    <template #title>
                        <el-icon size="18" @click="handleMenuItemClick(item)">
                            <component :is="item.icon" />
                        </el-icon>
                        <span @click="handleMenuItemClick(item)">{{ item.name }}</span>
                    </template>
                    <el-menu-item
                        v-for="(subItem, subIndex) in item.children"
                        :key="subItem.id ?? subItem.path"
                        :index="`${index}-${subIndex}`"
                        @click="handleMenuItemClick(subItem)"
                    >
                        <span class="sub-emoji">{{ subItem.emoji || '📖' }}</span>
                        <span class="sub-name">{{ subItem.name }}</span>
                    </el-menu-item>
                    <div v-if="!item.children.length" class="sub-empty">还没有知识库</div>
                </el-sub-menu>

                <el-menu-item v-else :index="String(index)" @click="handleMenuItemClick(item)">
                    <el-icon size="18">
                        <component :is="item.icon" />
                    </el-icon>
                    <span>{{ item.name }}</span>
                </el-menu-item>
            </template>
        </el-menu>
        <div class="sidebar-footer">
            <ThemePicker />
            <button
                class="settings-btn"
                type="button"
                title="设置"
                aria-label="设置"
                :class="{ active: route.path === '/settings' }"
                @click="router.push('/settings')"
            >
                <el-icon :size="18"><Setting /></el-icon>
            </button>
        </div>
    </aside>
</template>

<script lang="ts" setup>
import { useTitle } from '@vueuse/core'
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Document, Setting } from '@element-plus/icons-vue'
import { EpStar, EpNotebook } from 'vue-icons-plus/ep'
import { GrPin } from 'vue-icons-plus/gr'

import { useNavbarStore, type NavbarMenuItem } from '@store/index'
import { api } from '../utils/ipc'
import ThemePicker from '@components/ThemePicker.vue'

const navbarStore = useNavbarStore()
const winTitle = useTitle()
const router = useRouter()
const route = useRoute()

const menuList = ref<NavbarMenuItem[]>([
    { name: '笔记', icon: Document, path: '/' },
    { name: '小记', icon: GrPin, path: '/notes' },
    { name: '收藏', icon: EpStar, path: '/stars' },
    { name: '知识库', icon: EpNotebook, path: '/books', children: [] },
])

watch(
    () => navbarStore.knowledgeList,
    (newList) => {
        if (menuList.value[3]) menuList.value[3].children = newList
    },
    { immediate: true }
)

const activeIndex = computed(() => {
    const path = route.path
    if (path === '/' || path.startsWith('/doc')) return '0'
    if (path.startsWith('/notes')) return '1'
    if (path.startsWith('/stars')) return '2'
    if (path.startsWith('/books/')) {
        const id = Number(route.params.id)
        const children = menuList.value[3]?.children ?? []
        const subIndex = children.findIndex((item) => item.id === id)
        return subIndex >= 0 ? `3-${subIndex}` : '3'
    }
    if (path.startsWith('/books')) return '3'
    if (path.startsWith('/settings')) return ''
    return '0'
})

const openedMenus = computed(() => (route.path.startsWith('/books') ? ['3'] : []))
const menuKey = computed(
    () => `${activeIndex.value}:${menuList.value[3]?.children?.length ?? 0}`
)

watch(
    () => route.path,
    (path) => {
        if (path === '/' || path.startsWith('/doc')) winTitle.value = '工作台'
        else if (path.startsWith('/notes')) winTitle.value = '小记'
        else if (path.startsWith('/stars')) winTitle.value = '收藏'
        else if (path === '/books') winTitle.value = '知识库'
        else if (path.startsWith('/settings')) winTitle.value = '设置'
    },
    { immediate: true }
)

const handleMenuItemClick = (item: NavbarMenuItem) => {
    if (item.name && !item.path.startsWith('/books/')) winTitle.value = item.name === '笔记' ? '工作台' : item.name
    else winTitle.value = item.name
    if (item.path) router.push(item.path)
}

const loadKnowledgeList = async () => {
    const res = await api.getKnowledgeList()
    if (res.ok) {
        navbarStore.setKnowledgeList(
            res.data.map((k) => ({
                id: k.id,
                name: k.name,
                emoji: k.icon,
                path: `/books/${k.id}`,
            }))
        )
    }
}

onMounted(loadKnowledgeList)
</script>

<style scoped>
.sidebar {
    width: 220px;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg-sidebar);
    border-right: 1px solid var(--line);
    user-select: none;
}

.brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 20px 18px 12px;
}

.brand img {
    width: 36px;
    height: 36px;
}

.brand-name {
    font-size: 18px;
    font-weight: 600;
    line-height: 1.2;
}

.brand-sub {
    font-size: 12px;
    color: var(--text-muted);
}

.side-menu {
    flex: 1;
    overflow: auto;
    border-right: none;
    padding: 4px 8px 16px;
}

.sub-emoji {
    width: 18px;
    margin-right: 6px;
    font-size: 14px;
    line-height: 1;
    flex-shrink: 0;
}

.sub-name {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.sub-empty {
    padding: 4px 20px 10px 48px;
    font-size: 12px;
    color: var(--text-muted);
}

:deep(.el-menu) {
    border-right: none;
    background: transparent;
}

:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
    height: 42px;
    line-height: 42px;
    margin: 2px 0;
    border-radius: 8px;
    color: var(--text) !important;
}

:deep(.el-menu-item:hover),
:deep(.el-sub-menu__title:hover) {
    background: var(--bg-hover) !important;
}

:deep(.el-menu-item.is-active) {
    background: var(--menu-active) !important;
    color: var(--accent) !important;
    font-weight: 600;
}

.sidebar-footer {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px 14px;
}

.settings-btn {
    width: 36px;
    height: 36px;
    margin-left: auto;
    display: grid;
    place-items: center;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
}

.settings-btn:hover,
.settings-btn.active {
    background: var(--bg-hover);
    color: var(--accent);
}

:deep(.el-sub-menu .el-menu-item) {
    height: 38px;
    line-height: 38px;
    padding-left: 42px !important;
    font-size: 13px;
    display: flex;
    align-items: center;
}
</style>
