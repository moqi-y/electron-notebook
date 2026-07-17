<template>
    <div class="books">
        <div class="header">
            <h2>知识库</h2>
            <el-button type="primary" :icon="Plus" @click="showCreate = true">新建知识库</el-button>
        </div>
        <div v-if="loading" class="empty">加载中...</div>
        <div v-else-if="!list.length" class="empty">还没有知识库，点击右上角新建一个</div>
        <div v-else class="grid">
            <div v-for="k in list" :key="k.id" class="card" @click="open(k)">
                <div class="card-icon">
                    <GrBook size="32" color="#a1b3ff" />
                </div>
                <div class="card-body">
                    <div class="card-title">{{ k.name }}</div>
                    <div class="card-desc">{{ k.description || '暂无简介' }}</div>
                    <div class="card-meta">更新于 {{ formatTime(k.updatedAt) }}</div>
                </div>
            </div>
        </div>
        <CreateKnowledgeModal v-model:visible="showCreate" @submit="handleCreate" />
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { GrBook } from 'vue-icons-plus/gr'
import CreateKnowledgeModal from '@components/CreateKnowledgeModal.vue'
import { api } from '../utils/ipc'
import { useNavbarStore } from '@store/index'
import type { KnowledgeDTO } from '../utils/types'

const router = useRouter()
const navbarStore = useNavbarStore()
const list = ref<KnowledgeDTO[]>([])
const loading = ref(false)
const showCreate = ref(false)

const load = async () => {
    loading.value = true
    const res = await api.getKnowledgeList()
    loading.value = false
    if (res.ok) {
        list.value = res.data
        // 同步给侧边栏
        navbarStore.setKnowledgeList(
            res.data.map((k) => ({ id: k.id, name: k.name, path: `/books/${k.id}` }))
        )
    } else {
        ElMessage.error(res.message)
    }
}

const open = (k: KnowledgeDTO) => {
    router.push(`/books/${k.id}`)
}

const handleCreate = async (data: { name: string; description?: string }) => {
    const res = await api.createKnowledge(data)
    if (res.ok) {
        showCreate.value = false
        ElMessage.success('创建成功')
        list.value.unshift(res.data)
        navbarStore.appendKnowledge({
            id: res.data.id,
            name: res.data.name,
            path: `/books/${res.data.id}`,
        })
    } else {
        ElMessage.error(res.message)
    }
}

const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(load)
</script>

<style scoped>
.books {
    flex: 1;
    padding: 30px 40px;
    height: 100vh;
    box-sizing: border-box;
    overflow: auto;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
}

h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 500;
}

.empty {
    padding: 60px 0;
    text-align: center;
    color: #999;
    font-size: 14px;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
}

.card {
    display: flex;
    align-items: flex-start;
    padding: 20px;
    border: 1px solid #e8e8e8;
    border-radius: 8px;
    background: #fff;
    cursor: pointer;
    transition: all 0.2s;
}

.card:hover {
    border-color: #a1b3ff;
    box-shadow: 0 2px 12px rgba(161, 179, 255, 0.15);
    transform: translateY(-2px);
}

.card-icon {
    margin-right: 16px;
    flex-shrink: 0;
}

.card-body {
    flex: 1;
    min-width: 0;
}

.card-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 6px;
}

.card-desc {
    font-size: 13px;
    color: #666;
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.card-meta {
    font-size: 12px;
    color: #999;
}
</style>
