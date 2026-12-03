<template>
    <div v-if="loading" class="nb-empty">加载中...</div>
    <div v-else-if="!docs.length" class="nb-empty">还没有文档，从上方新建一篇开始记录</div>
    <div v-else class="nb-list">
        <div v-for="doc in docs" :key="doc.id" class="nb-row" @click="openDoc(doc)">
            <FcDocument size="22" />
            <div class="nb-row-main">
                <div class="nb-row-title">{{ doc.title || '未命名文档' }}</div>
                <div class="nb-row-meta">
                    {{ doc.knowledgeId == null ? '小记' : '知识库' }} · {{ formatRelative(doc.lastEditedAt) }}
                </div>
            </div>
            <button class="star" :class="{ on: doc.isStarred }" @click.stop="toggleStar(doc)">
                <el-icon>
                    <StarFilled v-if="doc.isStarred" />
                    <Star v-else />
                </el-icon>
                <span>{{ doc.isStarred ? '已收藏' : '收藏' }}</span>
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Star, StarFilled } from '@element-plus/icons-vue'
import { FcDocument } from 'vue-icons-plus/fc'
import { api } from '../utils/ipc'
import { formatRelative } from '../utils/time'
import type { DocumentDTO } from '../utils/types'
import { useDocumentStore } from '@store/index'

const docs = ref<DocumentDTO[]>([])
const loading = ref(false)
const router = useRouter()
const documentStore = useDocumentStore()

const loadRecent = async () => {
    loading.value = true
    const res = await api.getRecentDocuments(20)
    loading.value = false
    if (res.ok) docs.value = res.data
    else ElMessage.error(res.message)
}

const openDoc = (doc: DocumentDTO) => {
    documentStore.setDocId(doc.id)
    if (doc.knowledgeId == null) {
        router.push({ path: '/doc', query: { id: String(doc.id) } })
    } else {
        router.push(`/books/${doc.knowledgeId}`)
    }
}

const toggleStar = async (doc: DocumentDTO) => {
    const res = await api.toggleStar(doc.id)
    if (res.ok) doc.isStarred = !doc.isStarred
    else ElMessage.error(res.message)
}

onMounted(loadRecent)
</script>

<style scoped>
.star {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 6px;
}

.star:hover,
.star.on {
    color: var(--accent);
    background: var(--accent-soft);
}
</style>
