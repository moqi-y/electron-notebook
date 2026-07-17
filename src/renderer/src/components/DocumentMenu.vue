<template>
    <div class="menu-container">
        <div class="title">
            <span>知识库</span>
            <BsFillPlusSquareFill color="#bea1ff" @click="createDOC" />
        </div>
        <el-divider />
        <!-- 遍历渲染菜单列表 -->
        <div v-for="(item, index) in menuList" :key="index" class="menu-item"
            :class="{ 'active': activeIndex === index }" @click="handleItemClick(index)">
            {{ item.title }}
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { BsFillPlusSquareFill } from 'vue-icons-plus/bs'
import { useRouter } from 'vue-router';
import { MenuList } from '@interface/navbar'
import { v4 as uuidv4 } from 'uuid';
import { useDocumentStore } from "@store/index"

let documentStore = useDocumentStore()
const emit = defineEmits(['change'])

const router = useRouter()


const menuList = ref<MenuList[]>([])

// 2. 定义响应式状态：当前被选中的项的索引
// 图片中第一项有背景色，说明默认选中第一项，所以初始值为 0
const activeIndex = ref<number>(0)

const createDOC = () => {
    menuList.value.push({
        id: uuidv4(),
        title: '新建文档',
        createAt: new Date().toLocaleString(),
    })
}

// 3. 点击事件处理函数
const handleItemClick = (index: number) => {
    activeIndex.value = index
    documentStore.docId = menuList.value[index].id as string
}

onMounted(() => {
    documentStore.docId = menuList.value[activeIndex.value].id as string
    router.push({
        path: '/doc',
        query: {
            id: menuList.value[activeIndex.value].id as string
        }
    })
})

</script>

<style scoped>
/* 容器基础样式 */
.menu-container {
    width: 300px;
    /* 宽度根据你的布局调整 */
    background-color: #ffffff;
    border-right: 1px solid #f0f0f0;
    /* 可选：右侧边框 */
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.title {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    padding: 12px 16px 0;
    border-radius: 6px;
    /* 圆角 */
    cursor: pointer;
    font-size: 18px;
    font-weight: 400;
    color: #333333;
    transition: all 0.2s ease;
    /* 添加平滑过渡动画 */
}

/* 每一个菜单项的通用样式 */
.menu-item {
    padding: 12px 16px;
    margin-bottom: 4px;
    border-radius: 6px;
    /* 圆角 */
    cursor: pointer;
    font-size: 14px;
    color: #333333;
    transition: all 0.2s ease;
    /* 添加平滑过渡动画 */
}

/* 鼠标悬浮时的样式 (Hover) */
.menu-item:hover {
    background-color: #f5f5f5;
}

/* 选中的激活样式 (Active) - 对应图片中第一项的效果 */
.menu-item.active {
    background-color: #f2f2f2;
    /* 浅灰色背景 */
    font-weight: 600;
    /* 加粗字体 */
    color: #000000;
}
</style>