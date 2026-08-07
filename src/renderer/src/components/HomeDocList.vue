<template>
    <div class="list">
        <div v-if="loading" class="empty">加载中...</div>
        <div v-else-if="!docs.length" class="empty">还没有文档，去新建一篇吧 ✏️</div>
        <div v-else>
            <div class="list-bg" v-for="doc in docs" :key="doc.id">
                <div class="list-item" @click="openDoc(doc)">
                    <div class="list-item-title">
                        <div class="list-item-icon">
                            <FcDocument size="24" />
                        </div>
                        <span>{{ doc.title || '未命名文档' }}</span>
                    </div>
                    <div class="list-item-desc">
                        <span>{{ formatTime(doc.lastEditedAt) }}</span>
                    </div>
                    <div class="list-item-desc">
                        <span>{{ doc.knowledgeId == null ? '小记' : '知识库' }}</span>
                    </div>
                    <div class="list-item-option" @click.stop>
                        <el-popover placement="bottom-start" trigger="click">
                            <template #reference>
                                <EpMoreFilled size="12" />
                            </template>
                            <div class="opt-list">
                                <div @click="toggleStar(doc)">
                                    <EpStar size="16" :color="doc.isStarred ? '#ff513b' : '#999'" />
                                    <span>{{ doc.isStarred ? '取消收藏' : '收藏' }}</span>
                                </div>
                                <div @click="removeDocRecords(doc)">
                                    <EpBrush size="16" style="rotate: 180deg" />
                                    <span>移除记录</span>
                                </div>
                            </div>
                        </el-popover>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { FcDocument } from 'vue-icons-plus/fc'
import { EpMoreFilled, EpStar, EpBrush } from 'vue-icons-plus/ep'
import { api } from '../utils/ipc'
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
    router.push({ path: '/doc', query: { id: String(doc.id) } })
}

const toggleStar = async (doc: DocumentDTO) => {
    const res = await api.toggleStar(doc.id)
    if (res.ok) {
        doc.isStarred = !doc.isStarred
    } else {
        ElMessage.error(res.message)
    }
}

// const removeDoc = async (doc: DocumentDTO) => {
//     try {
//         await ElMessageBox.confirm(`确定删除「${doc.title || '未命名文档'}」吗？`, '提示', {
//             type: 'warning',
//         })
//     } catch {
//         return // 用户取消
//     }
//     const res = await api.deleteDocument(doc.id)
//     if (res.ok) {
//         docs.value = docs.value.filter((d) => d.id !== doc.id)
//         ElMessage.success('已删除')
//     } else {
//         ElMessage.error(res.message)
//     }
// }

const removeDocRecords = (doc: DocumentDTO) => {
    ElMessageBox.confirm(`确定删除【 ${doc.title || '未命名文档'} 】的浏览记录吗？`, '提示', {
        type: 'warning',
        cancelButtonText: '取消',
        confirmButtonText: '确定'
    
    })
        .then(async () => {
            docs.value = docs.value.filter((d) => d.id !== doc.id)
            ElMessage.success('已移除记录')
        })
        .catch(() => {
            // 用户取消
            ElMessage.info('已取消')
        })
}

const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(loadRecent)
</script>

<style scoped>
.list {
    width: 100%;
}

.empty {
    padding: 40px 0;
    text-align: center;
    color: #999;
    font-size: 14px;
}

.list-item {
    width: 100%;
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    box-sizing: border-box;
    border-bottom: 1px solid #e2e1e1;
    font-size: 14px;
    cursor: pointer;
}

.list-bg:hover {
    background-color: #eee;
}

.list-item-title {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    opacity: 0.8;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.list-item-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    flex-shrink: 0;
}

.list-item-desc {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 120px;
    opacity: 0.5;
    flex-shrink: 0;
}

.list-item-option {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    opacity: 0.5;
    cursor: pointer;
    visibility: hidden;
    flex-shrink: 0;
}

.list-bg:hover .list-item-option {
    visibility: visible;
}

.opt-list {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-around;
    min-height: 60px;
    cursor: pointer;
    visibility: visible;
}

.opt-list>div {
    width: 100%;
    display: flex;
    align-items: center;
    padding: 6px 8px;
}

.opt-list>div>span {
    margin-left: 6px;
}

.opt-list>div:hover {
    background-color: #eee;
}
</style>
