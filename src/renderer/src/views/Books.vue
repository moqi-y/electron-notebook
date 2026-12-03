<template>
    <div class="nb-page">
        <div class="nb-header">
            <h2>知识库</h2>
            <el-button type="primary" :icon="Plus" @click="showCreate = true">新建知识库</el-button>
        </div>
        <div v-if="loading" class="nb-empty">加载中...</div>
        <div v-else-if="!list.length" class="nb-empty">还没有知识库，把同一主题的文档放在一起</div>
        <div v-else class="nb-card-grid">
            <div v-for="k in list" :key="k.id" class="nb-card" @click="open(k)">
                <GrBook class="brand-icon" size="28" />
                <div class="card-body">
                    <div class="card-title">{{ k.name }}</div>
                    <div class="card-desc">{{ k.description || '暂无简介' }}</div>
                    <div class="card-meta">更新于 {{ formatRelative(k.updatedAt) }}</div>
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
import { formatRelative } from '../utils/time'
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

onMounted(load)
</script>

<style scoped>
.card-body {
    flex: 1;
    min-width: 0;
}

.card-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
}

.card-desc {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.card-meta {
    font-size: 12px;
    color: var(--text-muted);
}
</style>
