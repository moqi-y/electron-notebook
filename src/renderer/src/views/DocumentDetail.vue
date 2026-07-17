<template>
    <div class="doc-detail">
        <Edit v-if="id" :id="id" />
        <div v-else class="empty">请在左侧选择一篇文档</div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import Edit from '@components/Edit.vue'
import { useRoute } from 'vue-router'
import { useDocumentStore } from '@store/index'

const route = useRoute()
const documentStore = useDocumentStore()
const id = ref<string | number>('')

const syncId = () => {
    // 优先用 URL query，再用 store
    const qid = route.query.id
    if (qid) {
        id.value = isNaN(Number(qid)) ? String(qid) : Number(qid)
    } else {
        id.value = documentStore.docId
    }
}

onMounted(syncId)
watch(() => route.query.id, syncId)
watch(() => documentStore.docId, syncId)
</script>

<style scoped>
.doc-detail {
    flex: 1;
    height: 100vh;
    overflow: hidden;
}

.empty {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #999;
    font-size: 14px;
    height: 100vh;
}
</style>
