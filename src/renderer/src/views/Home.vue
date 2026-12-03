<template>
    <div class="nb-page home">
        <section>
            <h2 class="section-title">开始</h2>
            <div class="action-row">
                <CreateDocumentCard @created="onDocumentCreated" />
                <EnterCard />
            </div>
        </section>
        <section class="recent">
            <div class="section-head">
                <h2 class="section-title">最近编辑</h2>
                <span class="section-hint">按最后修改时间排序</span>
            </div>
            <HomeDocList />
        </section>
    </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import CreateDocumentCard from '@components/CreateDocumentCard.vue'
import EnterCard from '@components/EnterCard.vue'
import HomeDocList from '@components/HomeDocList.vue'
import { useDocumentStore } from '@store/index'

const router = useRouter()
const documentStore = useDocumentStore()

const onDocumentCreated = ({ docId, knowledgeId }: { docId: number; knowledgeId: number | null }) => {
    documentStore.setDocId(docId)
    if (knowledgeId == null) {
        router.push({ path: '/doc', query: { id: String(docId) } })
    } else {
        router.push(`/books/${knowledgeId}`)
    }
}
</script>

<style scoped>
.section-title {
    margin: 0 0 14px;
    font-size: 15px;
    font-weight: 600;
    color: var(--text-secondary);
}

.action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.recent {
    margin-top: 32px;
}

.section-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
}

.section-hint {
    font-size: 12px;
    color: var(--text-muted);
}
</style>
