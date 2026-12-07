<template>
    <el-popover placement="bottom-start" :width="200" trigger="hover">
        <template #reference>
            <div class="box">
                <el-icon class="brand-icon" size="24">
                    <Document />
                </el-icon>
                <div class="title">
                    <div>新建文档</div>
                    <div class="sub-title">创建新文档、小记</div>
                </div>
                <el-icon class="arrow" size="16">
                    <ArrowDown />
                </el-icon>
            </div>
        </template>
        <div class="pop-list">
            <div class="pop-item" @click="handleCreateDocument">
                <GrDocumentNotes class="brand-icon" size="14" />
                <span>新建文档</span>
            </div>
            <div class="pop-item" @click="handleCreateNote">
                <GrErase class="tone-end" size="14" />
                <span>新建小记</span>
            </div>
        </div>
    </el-popover>

    <!-- 选择知识库弹窗（"新建文档" 走这里） -->
    <SelectKnowledgeModal
        v-model:visible="showKnowledgeModal"
        :knowledgeList="knowledgeOptions"
        :loading="knowledgeLoading"
        @submit="onKnowledgeSelected"
    />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Document, ArrowDown } from '@element-plus/icons-vue'
import { GrDocumentNotes, GrErase } from 'vue-icons-plus/gr'
import { ElMessage } from 'element-plus'

import SelectKnowledgeModal, { type KnowledgeOption } from './SelectKnowledgeModal.vue'
import { useNavbarStore } from '@store/index'
import { api } from '../utils/ipc'

const emit = defineEmits<{
    /** 新建小记成功后通知父组件（父组件负责跳转） */
    (e: 'created', payload: { docId: number; knowledgeId: number | null }): void
}>()

const navbarStore = useNavbarStore()

// 弹窗状态
const showKnowledgeModal = ref(false)
const knowledgeLoading = ref(false)

// 知识库列表（用 store 已有数据；如果空就现拉一次）
const knowledgeOptions = ref<KnowledgeOption[]>([])

const ensureKnowledgeList = async () => {
    if (navbarStore.knowledgeList.length > 0) {
        knowledgeOptions.value = navbarStore.knowledgeList
            .filter((k) => k.id != null)
            .map((k) => ({ id: k.id as number, name: k.name }))
        return
    }
    knowledgeLoading.value = true
    const res = await api.getKnowledgeList()
    knowledgeLoading.value = false
    if (res.ok) {
        knowledgeOptions.value = res.data.map((k) => ({ id: k.id, name: k.name }))
    } else {
        ElMessage.error(res.message)
    }
}

// ========== "新建文档" 入口 ==========
const handleCreateDocument = async () => {
    // popover 是 hover 触发的，点击后要手动关掉
    ;(document.activeElement as HTMLElement | null)?.blur()
    await ensureKnowledgeList()
    if (knowledgeOptions.value.length === 0) {
        ElMessage.warning('还没有知识库，请先创建一个')
        return
    }
    showKnowledgeModal.value = true
}

const onKnowledgeSelected = async ({ knowledgeId }: { knowledgeId: number }) => {
    const res = await api.createDocument({ knowledgeId })
    if (res.ok) {
        ElMessage.success('文档已创建')
        emit('created', { docId: res.data.id, knowledgeId: res.data.knowledgeId })
    } else {
        ElMessage.error(res.message)
    }
}

// ========== "新建小记" 入口 ==========
const handleCreateNote = async () => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    const res = await api.createDocument({ knowledgeId: null })
    if (res.ok) {
        ElMessage.success('小记已创建')
        emit('created', { docId: res.data.id, knowledgeId: null })
    } else {
        ElMessage.error(res.message)
    }
}

onMounted(() => {
    ensureKnowledgeList()
})
</script>

<style scoped>
.box {
    width: 240px;
    height: 72px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--bg-card);
    display: flex;
    justify-content: flex-start;
    gap: 12px;
    padding: 0 16px;
    align-items: center;
    user-select: none;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

.box:hover {
    border-color: var(--card-hover-border);
    box-shadow: var(--shadow);
    transform: translateY(-1px);
}

.title {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: flex-start;
    font-size: 14px;
    color: var(--text);
}

.sub-title {
    font-size: 12px;
    color: var(--text-muted);
}

.arrow {
    margin-left: auto;
    color: var(--text-muted);
}

.tone-end {
    color: var(--accent-end);
}

.pop-list {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: flex-start;
    font-size: 14px;
    color: var(--text);
    user-select: none;
}

.pop-item {
    width: calc(100% - 16px);
    display: flex;
    justify-content: flex-start;
    align-items: center;
    height: 40px;
    cursor: pointer;
    padding: 0 8px;
}

.pop-item span {
    margin-left: 6px;
}

.pop-item:hover {
    background-color: var(--bg-hover);
    border-radius: 6px;
}
</style>
