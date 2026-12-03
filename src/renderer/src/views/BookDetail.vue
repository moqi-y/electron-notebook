<template>
    <div class="book-detail">
        <DocumentMenu />
        <div class="main">
            <Edit v-if="hasDoc" :id="docId" />
            <div v-else class="empty">
                <div class="empty-content">
                    <h3>📖 {{ knowledge?.name || '知识库' }}</h3>
                    <p v-if="knowledge?.description">{{ knowledge.description }}</p>
                    <p v-else class="muted">点击右上角 + 新建一篇文档开始记录</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocumentMenu from '@components/DocumentMenu.vue'
import Edit from '@components/Edit.vue'
import { useDocumentStore } from '@store/index'
import { api } from '../utils/ipc'
import type { KnowledgeDTO } from '../utils/types'

const route = useRoute()
const documentStore = useDocumentStore()

const knowledge = ref<KnowledgeDTO | null>(null)
const knowledgeId = computed<number | null>(() => {
    const id = route.params.id
    if (id == null) return null
    const n = Number(id)
    return isNaN(n) ? null : n
})

const docId = computed(() => documentStore.docId)
const hasDoc = computed(() => docId.value !== '' && docId.value != null)

const loadKnowledge = async () => {
    if (knowledgeId.value == null) {
        knowledge.value = null
        return
    }
    const res = await api.getKnowledge(knowledgeId.value)
    if (res.ok) knowledge.value = res.data
    else ElMessage.error(res.message)
}

onMounted(loadKnowledge)
watch(knowledgeId, loadKnowledge)
</script>

<style scoped>
.book-detail {
    display: flex;
    flex-direction: row;
    height: 100%;
    overflow: hidden;
    background: var(--bg-card);
}

.main {
    flex: 1;
    overflow: hidden;
}

.empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    background:
        radial-gradient(circle at 50% 40%, rgba(181, 123, 255, 0.12), transparent 46%),
        var(--bg-app);
}

.empty-content {
    text-align: center;
    color: #999;
}

.empty-content h3 {
    font-size: 18px;
    margin-bottom: 8px;
    color: #666;
    font-weight: 500;
}

.empty-content p {
    font-size: 14px;
    margin: 4px 0;
}

.muted {
    color: #bbb;
}
</style>
