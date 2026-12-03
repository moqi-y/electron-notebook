<template>
    <div class="nb-page">
        <div class="nb-header">
            <h2>收藏</h2>
        </div>
        <div v-if="loading" class="nb-empty">加载中...</div>
        <div v-else-if="!docs.length" class="nb-empty">还没有收藏，在文档里点一下星标就会出现在这里</div>
        <div v-else class="nb-list">
            <div v-for="doc in docs" :key="doc.id" class="nb-row" @click="openDoc(doc)">
                <FcDocument size="20" />
                <div class="nb-row-main">
                    <div class="nb-row-title">{{ doc.title || '未命名文档' }}</div>
                    <div class="nb-row-meta">
                        {{ doc.knowledgeId == null ? '小记' : '知识库' }} · {{ formatRelative(doc.lastEditedAt) }}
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
import { formatRelative } from '../utils/time'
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
    if (doc.knowledgeId == null) {
        router.push({ path: '/doc', query: { id: String(doc.id) } })
    } else {
        router.push(`/books/${doc.knowledgeId}`)
    }
}

const unstar = async (doc: DocumentDTO) => {
    const res = await api.toggleStar(doc.id)
    if (res.ok) {
        docs.value = docs.value.filter((d) => d.id !== doc.id)
    } else {
        ElMessage.error(res.message)
    }
}

onMounted(loadStars)
</script>

<style scoped>
.actions {
    flex-shrink: 0;
}
</style>
