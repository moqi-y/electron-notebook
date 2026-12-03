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
                <span class="kb-emoji">{{ k.icon || '📖' }}</span>
                <div class="card-body">
                    <div class="card-title">{{ k.name }}</div>
                    <div class="card-desc">{{ k.description || '暂无简介' }}</div>
                    <div class="card-meta">更新于 {{ formatRelative(k.updatedAt) }}</div>
                </div>
                <button type="button" class="card-delete" @click.stop="askDelete(k)">删除</button>
            </div>
        </div>
        <CreateKnowledgeModal v-model:visible="showCreate" @submit="handleCreate" />
        <DeleteKnowledgeDialog v-model:visible="showDelete" :name="pending?.name || ''" @confirm="confirmDelete" />
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import CreateKnowledgeModal from '@components/CreateKnowledgeModal.vue'
import DeleteKnowledgeDialog from '@components/DeleteKnowledgeDialog.vue'
import { api } from '../utils/ipc'
import { formatRelative } from '../utils/time'
import { useNavbarStore } from '@store/index'
import type { KnowledgeDTO } from '../utils/types'

const router = useRouter()
const route = useRoute()
const navbarStore = useNavbarStore()
const list = ref<KnowledgeDTO[]>([])
const loading = ref(false)
const showCreate = ref(false)
const showDelete = ref(false)
const pending = ref<KnowledgeDTO | null>(null)

const load = async () => {
    loading.value = true
    const res = await api.getKnowledgeList()
    loading.value = false
    if (res.ok) {
        list.value = res.data
        // 同步给侧边栏
        navbarStore.setKnowledgeList(
            res.data.map((k) => ({ id: k.id, name: k.name, emoji: k.icon, path: `/books/${k.id}` }))
        )
    } else {
        ElMessage.error(res.message)
    }
}

const open = (k: KnowledgeDTO) => {
    router.push(`/books/${k.id}`)
}

const handleCreate = async (data: { name: string; description?: string; icon?: string }) => {
    const res = await api.createKnowledge(data)
    if (res.ok) {
        showCreate.value = false
        ElMessage.success('创建成功')
        list.value.unshift(res.data)
        navbarStore.appendKnowledge({
            id: res.data.id,
            name: res.data.name,
            emoji: res.data.icon,
            path: `/books/${res.data.id}`,
        })
    } else {
        ElMessage.error(res.message)
    }
}

const askDelete = (knowledge: KnowledgeDTO) => {
    pending.value = knowledge
    showDelete.value = true
}

const confirmDelete = async () => {
    const target = pending.value
    if (!target) return
    const res = await api.deleteKnowledge(target.id)
    if (!res.ok) {
        ElMessage.error(res.message)
        return
    }
    list.value = list.value.filter((item) => item.id !== target.id)
    navbarStore.removeKnowledge(target.id)
    ElMessage.success('知识库已删除')
    if (route.path === `/books/${target.id}`) {
        router.push('/books')
    }
}

onMounted(load)
</script>

<style scoped>
.kb-emoji {
    font-size: 28px;
    line-height: 1;
}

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

.card-delete {
    flex-shrink: 0;
    align-self: center;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 6px;
    opacity: 0;
}

.nb-card:hover .card-delete {
    opacity: 1;
}

.card-delete:hover {
    color: #d4564e;
    background: rgba(212, 86, 78, 0.1);
}
</style>
