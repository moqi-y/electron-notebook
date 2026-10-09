<template>
    <div class="menu-container">
        <div class="title">
            <span>{{ knowledge?.name || '知识库' }}</span>
            <BsFillPlusSquareFill color="#bea1ff" @click="handleCreateDoc"/>
        </div>
        <el-divider />
        <div v-if="loading" class="empty">加载中...</div>
        <div v-else-if="!menuList.length" class="empty">还没有文档，点 + 新建一篇吧</div>
        <div v-for="item in menuList" :key="item.id" class="menu-item"
            :class="{ active: activeId === item.id }" @click="handleItemClick(item)">
            <FcDocument size="14" style="margin-right: 6px" />
            <span class="item-title">{{ item.title || '未命名文档' }}</span>
            <!-- 删除文档,阻止冒泡 -->
            <el-icon color="rgb(245, 108, 108)" @click.stop="deleteDoc(item)">
                <DeleteFilled />
            </el-icon>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { DeleteFilled } from '@element-plus/icons-vue'
import { BsFillPlusSquareFill } from 'vue-icons-plus/bs'
import { FcDocument } from 'vue-icons-plus/fc'

import { useDocumentStore } from '@store/index'
import { api } from '../utils/ipc'
import type { DocumentDTO, KnowledgeDTO } from '../utils/types'
import { ElMessage, ElMessageBox } from 'element-plus'

// 路由：/books/:id  时取 id
const route = useRoute()
const documentStore = useDocumentStore()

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
            menuList.value = menuList.value.filter((item) => item.id !== doc.id)
            if (activeId.value === doc.id) {
                activeId.value = null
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
    width: 260px;
    height: 100vh;
    background-color: #ffffff;
    border-right: 1px solid #f0f0f0;
    padding-bottom: 20px;
    overflow-y: auto;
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
    color: #333333;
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
    color: #333333;
    transition: all 0.2s ease;
}

.item-title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.menu-item:hover {
    background-color: #f5f5f5;
}

.menu-item.active {
    background-color: #f2f2f2;
    font-weight: 600;
    color: #000000;
}

.empty {
    padding: 20px 16px;
    color: #999;
    font-size: 13px;
    text-align: center;
}
</style>
