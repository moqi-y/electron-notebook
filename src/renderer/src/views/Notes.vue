<template>
    <div class="nb-page">
        <div class="nb-header">
            <h2>小记</h2>
            <el-button type="primary" :icon="Plus" @click="createNote">新建小记</el-button>
        </div>
        <el-input v-model="search" placeholder="搜索小记标题" clearable class="nb-search" />
        <div v-if="loading" class="nb-empty">加载中...</div>
        <div v-else-if="!filtered.length" class="nb-empty">
            {{ search.trim() ? '没有匹配的小记' : '还没有小记，写一条只属于自己的记录' }}
        </div>
        <div v-else class="nb-list">
            <div v-for="doc in filtered" :key="doc.id" class="nb-row" @click="openDoc(doc)">
                <FcDocument size="20" />
                <div class="nb-row-main">
                    <div class="nb-row-title">{{ doc.title || '未命名小记' }}</div>
                    <div class="nb-row-meta">{{ formatRelative(doc.lastEditedAt) }}</div>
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
import { formatRelative } from '../utils/time'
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
            confirmButtonText: '确定',
            cancelButtonText: '取消',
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

onMounted(loadNotes)
</script>

<style scoped>
.actions {
    display: flex;
    gap: 4px;
    flex-shrink: 0;
}
</style>
