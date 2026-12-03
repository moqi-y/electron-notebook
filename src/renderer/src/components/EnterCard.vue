<template>
    <div class="box" @click="createKonwledge">
        <el-icon class="brand-icon" size="24">
            <GrBook />
        </el-icon>
        <div class="title">
            <div>新建知识库</div>
            <div class="sub-title">使用知识库整理知识</div>
        </div>
    </div>
    <CreateKnowledgeModal v-model:visible="showModal" @submit="handleCreate" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GrBook } from 'vue-icons-plus/gr'
import CreateKnowledgeModal from '@components/CreateKnowledgeModal.vue'
import { ElMessage } from 'element-plus'

import { useNavbarStore } from '@store/index'
import { api } from '../utils/ipc'

const navbarStore = useNavbarStore()

const showModal = ref(false)
const createKonwledge = () => {
    showModal.value = true
}

const handleCreate = async (data: { name: string; description?: string }) => {
    const res = await api.createKnowledge(data)
    if (res.ok) {
        showModal.value = false
        ElMessage.success('知识库创建成功')
        // 把新知识库塞进 store，导航栏的子菜单会自动更新
        navbarStore.appendKnowledge({
            id: res.data.id,
            name: res.data.name,
            path: `/books/${res.data.id}`, // 注意：是真实路径，不是命名占位符
        })
    } else {
        ElMessage.error(res.message)
    }
}
</script>

<style scoped>
.box {
    width: 240px;
    height: 72px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--bg-card);
    display: flex;
    justify-content: flex-start;
    gap: 12px;
    padding: 0 16px;
    align-items: center;
    user-select: none;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

.box:hover {
    border-color: var(--card-hover-border);
    box-shadow: var(--shadow);
    transform: translateY(-1px);
}

.title {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: flex-start;
    font-size: 14px;
    color: var(--text);
}

.sub-title {
    font-size: 12px;
    color: var(--text-muted);
}
</style>
