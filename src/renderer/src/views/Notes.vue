<template>
    <div class="notes">
        <div class="header">
            <h2>小记</h2>
            <el-button type="primary" :icon="Plus" @click="createNote">新建小记</el-button>
        </div>
        <el-input v-model="search" placeholder="搜索小记标题" clearable class="search" />
        <div v-if="loading" class="empty">加载中...</div>
        <div v-else-if="!filtered.length" class="empty">还没有小记</div>
        <div v-else class="list">
            <div v-for="doc in filtered" :key="doc.id" class="item" @click="openDoc(doc)">
                <FcDocument size="20" />
                <div class="info">
                    <div class="title">{{ doc.title || '未命名小记' }}</div>
                    <div class="meta">{{ formatTime(doc.lastEditedAt) }}</div>
                </div>
                <div class="actions" @click.stop>
                    <el-button text :icon="doc.isStarred ? StarFilled : Star" @click="toggleStar(doc)">
                        {{ doc.isStarred ? '已收藏' : '收藏' }}
                    </el-button>
                    <el-button text type="danger" @click="removeDoc(doc)">删除</el-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Star, StarFilled } from '@element-plus/icons-vue'
import { FcDocument } from 'vue-icons-plus/fc'
import { api } from '../utils/ipc'
import { useDocumentStore } from '@store/index'
import type { DocumentDTO } from '../utils/types'

const router = useRouter()
const documentStore = useDocumentStore()
const docs = ref<DocumentDTO[]>([])
const loading = ref(false)
const search = ref('')

const filtered = computed(() => {
    const kw = search.value.trim().toLowerCase()
    if (!kw) return docs.value
    return docs.value.filter((d) => d.title.toLowerCase().includes(kw))
})

const loadNotes = async () => {
    loading.value = true
    const res = await api.getDocuments({ knowledgeId: null })
    loading.value = false
    if (res.ok) docs.value = res.data
    else ElMessage.error(res.message)
}

const openDoc = (doc: DocumentDTO) => {
    documentStore.setDocId(doc.id)
    router.push({ path: '/doc', query: { id: String(doc.id) } })
}

const createNote = async () => {
    const res = await api.createDocument({ knowledgeId: null })
    if (res.ok) {
        docs.value.unshift(res.data)
        openDoc(res.data)
    } else {
        ElMessage.error(res.message)
    }
}

const toggleStar = async (doc: DocumentDTO) => {
    const res = await api.toggleStar(doc.id)
    if (res.ok) doc.isStarred = !doc.isStarred
    else ElMessage.error(res.message)
}

const removeDoc = async (doc: DocumentDTO) => {
    try {
        await ElMessageBox.confirm(`确定删除「${doc.title || '未命名小记'}」吗？`, '提示', {
            type: 'warning',
        })
    } catch {
        return
    }
    const res = await api.deleteDocument(doc.id)
    if (res.ok) {
        docs.value = docs.value.filter((d) => d.id !== doc.id)
        ElMessage.success('已删除')
    } else {
        ElMessage.error(res.message)
    }
}

const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(loadNotes)
</script>

<style scoped>
.notes {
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
    margin-bottom: 20px;
}

h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 500;
}

.search {
    margin-bottom: 20px;
    max-width: 400px;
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
