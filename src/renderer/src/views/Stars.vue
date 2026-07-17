<template>
    <div class="stars">
        <h2>收藏</h2>
        <div v-if="loading" class="empty">加载中...</div>
        <div v-else-if="!docs.length" class="empty">还没有收藏内容</div>
        <div v-else class="list">
            <div v-for="doc in docs" :key="doc.id" class="item" @click="openDoc(doc)">
                <FcDocument size="20" />
                <div class="info">
                    <div class="title">{{ doc.title || '未命名文档' }}</div>
                    <div class="meta">
                        {{ doc.knowledgeId == null ? '小记' : '知识库' }} ·
                        {{ formatTime(doc.lastEditedAt) }}
                    </div>
                </div>
                <div class="actions" @click.stop>
                    <el-button text :icon="StarFilled" @click="unstar(doc)">取消收藏</el-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { StarFilled } from '@element-plus/icons-vue'
import { FcDocument } from 'vue-icons-plus/fc'
import { api } from '../utils/ipc'
import { useDocumentStore } from '@store/index'
import type { DocumentDTO } from '../utils/types'

const router = useRouter()
const documentStore = useDocumentStore()
const docs = ref<DocumentDTO[]>([])
const loading = ref(false)

const loadStars = async () => {
    loading.value = true
    const res = await api.getDocuments({ isStarred: true })
    loading.value = false
    if (res.ok) docs.value = res.data
    else ElMessage.error(res.message)
}

const openDoc = (doc: DocumentDTO) => {
    documentStore.setDocId(doc.id)
    router.push({ path: '/doc', query: { id: String(doc.id) } })
}

const unstar = async (doc: DocumentDTO) => {
    const res = await api.toggleStar(doc.id)
    if (res.ok) {
        docs.value = docs.value.filter((d) => d.id !== doc.id)
    } else {
        ElMessage.error(res.message)
    }
}

const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(loadStars)
</script>

<style scoped>
.stars {
    flex: 1;
    padding: 30px 40px;
    height: 100vh;
    box-sizing: border-box;
    overflow: auto;
}

h2 {
    margin: 0 0 20px;
    font-size: 22px;
    font-weight: 500;
}

.empty {
    padding: 40px 0;
    text-align: center;
    color: #999;
    font-size: 14px;
}

.item {
    display: flex;
    align-items: center;
    padding: 14px 16px;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;
    transition: background 0.2s;
}

.item:hover {
    background: #fafafa;
}

.info {
    flex: 1;
    margin-left: 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.title {
    font-size: 15px;
    color: #333;
}

.meta {
    font-size: 12px;
    color: #999;
}

.actions {
    display: flex;
    gap: 8px;
}
</style>
