<template>
    <div class="menu-container">
        <div class="title">
            <span class="title-name">
                <span class="kb-emoji">{{ knowledge?.icon || '📖' }}</span>
                <span>{{ knowledge?.name || '知识库' }}</span>
            </span>
            <span class="title-actions">
                <button type="button" class="delete-kb" title="删除知识库" @click="askDelete">删除</button>
                <BsFillPlusSquareFill class="add-doc" @click="handleCreateDoc"/>
            </span>
        </div>
        <el-divider />
        <div v-if="loading" class="empty">加载中...</div>
        <div v-else-if="!menuList.length" class="empty">还没有文档，点 + 新建一篇吧</div>
        <div v-for="item in menuList" :key="item.id" class="menu-item"
            :class="{ active: activeId === item.id }" @click="handleItemClick(item)">
            <FcDocument size="14" style="margin-right: 6px" />
            <span class="item-title">{{ item.title || '未命名文档' }}</span>
            <!-- 删除文档,阻止冒泡 -->
            <el-icon class="delete" color="#e06a5c" @click.stop="deleteDoc(item)">
                <DeleteFilled />
            </el-icon>
        </div>
    </div>
    <DeleteKnowledgeDialog
        v-model:visible="showDelete"
        :name="knowledge?.name || ''"
        @confirm="confirmDelete"
    />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DeleteFilled } from '@element-plus/icons-vue'
import { BsFillPlusSquareFill } from 'vue-icons-plus/bs'
import { FcDocument } from 'vue-icons-plus/fc'

import { useDocumentStore, useNavbarStore } from '@store/index'
import DeleteKnowledgeDialog from '@components/DeleteKnowledgeDialog.vue'
import { api } from '../utils/ipc'
import type { DocumentDTO, KnowledgeDTO } from '../utils/types'
import { ElMessage, ElMessageBox } from 'element-plus'

// 路由：/books/:id  时取 id
const route = useRoute()
const router = useRouter()
const documentStore = useDocumentStore()
const navbarStore = useNavbarStore()
const showDelete = ref(false)

const knowledgeId = computed<number | null>(() => {
    const id = route.params.id
    if (id == null) return null
    const n = Number(id)
    return isNaN(n) ? null : n
})

const knowledge = ref<KnowledgeDTO | null>(null)
const menuList = ref<DocumentDTO[]>([])
const activeId = ref<number | null>(null)
const loading = ref(false)

const loadKnowledge = async () => {
    if (knowledgeId.value == null) {
        knowledge.value = null
        return
    }
    const res = await api.getKnowledge(knowledgeId.value)
    if (res.ok) knowledge.value = res.data
}

const loadDocuments = async () => {
    if (knowledgeId.value == null) {
        menuList.value = []
        return
    }
    loading.value = true
    const res = await api.getDocuments({ knowledgeId: knowledgeId.value })
    loading.value = false
    if (res.ok) {
        menuList.value = res.data
        // 如果当前 store 里的 docId 属于这个知识库，保持选中；否则选第一篇
        const found = res.data.find((d) => d.id === documentStore.docId)
        if (found) {
            activeId.value = found.id
        } else if (res.data.length > 0) {
            activeId.value = res.data[0].id
            openDocument(res.data[0])
        } else {
            activeId.value = null
        }
    } else {
        ElMessage.error(res.message)
    }
}

/**
 * 打开文档
 *
 * 注意：这里只更新 store，不再 router.push('/doc')。
 * DocumentMenu 只在 BookDetail（路由 /books/:id）里使用，
 * BookDetail 自己已经根据 store.docId 渲染右侧 <Edit />，
 * 如果再 push 到 /doc 会把 BookDetail 整个卸载掉，
 * 导致左侧文档树消失、用户被"踢"出知识库布局。
 */
const openDocument = (doc: DocumentDTO) => {
    documentStore.setDocId(doc.id)
}

const handleItemClick = (doc: DocumentDTO) => {
    activeId.value = doc.id
    openDocument(doc)
}

const askDelete = () => {
    if (!knowledge.value) return
    showDelete.value = true
}

const confirmDelete = async () => {
    if (knowledgeId.value == null || !knowledge.value) return
    const id = knowledgeId.value
    const res = await api.deleteKnowledge(id)
    if (!res.ok) {
        ElMessage.error(res.message)
        return
    }
    navbarStore.removeKnowledge(id)
    documentStore.setDocId('')
    ElMessage.success('知识库已删除')
    router.push('/books')
}

const handleCreateDoc = async () => {
    if (knowledgeId.value == null) {
        ElMessage.warning('请先选择一个知识库')
        return
    }
    const res = await api.createDocument({ knowledgeId: knowledgeId.value })
    if (res.ok) {
        ElMessage.success('文档已创建')
        menuList.value.unshift(res.data)
        activeId.value = res.data.id
        openDocument(res.data)
    } else {
        ElMessage.error(res.message)
    }
}

/**
 * 删除文档
 * @param doc 文档
 */
const deleteDoc = async (doc: DocumentDTO) => {
    ElMessageBox.confirm('确定要删除该文档吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        const res = await api.deleteDocument(doc.id)
        if (res.ok) {
            ElMessage.success('文档已删除')
            const index = menuList.value.findIndex((item) => item.id === doc.id)
            menuList.value = menuList.value.filter((item) => item.id !== doc.id)
            if (activeId.value === doc.id) {
                const next = menuList.value[index] ?? menuList.value[index - 1]
                if (next) {
                    activeId.value = next.id
                    openDocument(next)
                } else {
                    activeId.value = null
                    documentStore.setDocId('')
                }
            }
        } else {
            ElMessage.error(res.message)
        }
    })
        .catch(() => {
            ElMessage.info('已取消删除')
        })
}

watch(
    knowledgeId,
    async () => {
        await loadKnowledge()
        await loadDocuments()
    },
    { immediate: true }
)
</script>

<style scoped>
.menu-container {
    width: 240px;
    height: 100%;
    background: var(--bg-sidebar);
    border-right: 1px solid var(--line);
    padding-bottom: 20px;
    overflow-y: auto;
}

.title-name {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}

.kb-emoji {
    font-size: 18px;
    line-height: 1;
}

.title-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
}

.delete-kb {
    border: none;
    background: transparent;
    color: var(--text-muted);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    padding: 2px 4px;
}

.delete-kb:hover {
    color: #d4564e;
}

.title {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 16px 16px 0;
    border-radius: 6px;
    cursor: pointer;
    font-size: 18px;
    font-weight: 400;
    color: var(--text);
    transition: all 0.2s ease;
}

.menu-item {
    display: flex;
    align-items: center;
    padding: 10px 16px;
    margin: 2px 8px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    color: var(--text);
    transition: all 0.2s ease;
}

.item-title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.menu-item .delete {
    opacity: 0;
    margin-left: 6px;
}

.menu-item:hover .delete {
    opacity: 1;
}

.menu-item:hover {
    background-color: var(--bg-hover);
}

.add-doc {
    color: var(--accent);
    cursor: pointer;
}

.menu-item.active {
    background: var(--menu-active);
    font-weight: 600;
    color: var(--accent);
}

.empty {
    padding: 20px 16px;
    color: var(--text-muted);
    font-size: 13px;
    text-align: center;
}
</style>
