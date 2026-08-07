<template>
    <div class="home">
        <div class="box-title">开始</div>
        <div class="enter-box">
            <div class="enter-item">
                <CreateDocumentCard @created="onDocumentCreated" />
            </div>
            <div class="enter-item">
                <EnterCard />
            </div>
        </div>
        <div class="box-title">文档</div>
        <div class="document">
            <!-- <MyTabs class="tabs" v-model="activeTab" :tabs="tabList" @change="onTabChange" /> -->
             <span style="font-size: 12px;font-weight:bold;color: #ccc;">最近浏览记录</span>
            <HomeDocList :key="refreshKey" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CreateDocumentCard from '@components/CreateDocumentCard.vue'
import EnterCard from '@components/EnterCard.vue'
// import MyTabs from '@components/MyTabs.vue'
import HomeDocList from '@components/HomeDocList.vue'
import { useDocumentStore } from '@store/index'

const router = useRouter()
const documentStore = useDocumentStore()
// const activeTab = ref('edit')
// const tabList = ref([
//     { key: 'edit', label: '最近浏览记录' },
//     // { key: 'view', label: '浏览过' }
// ])

// 文档创建成功后，触发 HomeDocList 刷新（同时跳转到对应编辑器）
const refreshKey = ref(0)

// const onTabChange = (key: string) => {
//     if (key === 'edit') {
//         activeTab.value = 'edit'
//     } else if (key === 'view') {
//         activeTab.value = 'view'
//     }
// }

const onDocumentCreated = ({ docId, knowledgeId }: { docId: number; knowledgeId: number | null }) => {
    // 刷新首页列表
    refreshKey.value++
    // 设置当前文档 id（让 Edit 知道打开哪篇）
    documentStore.setDocId(docId)
    // 跳到对应页面
    if (knowledgeId == null) {
        // 小记：跳到独立文档详情
        router.push({ path: '/doc', query: { id: String(docId) } })
    } else {
        // 知识库下的文档：跳到知识库详情（左侧菜单 + 右侧编辑器）
        router.push(`/books/${knowledgeId}`)
    }
}
</script>

<style scoped>
.home {
    width: 100%;
    margin-left: 20px;
}

.box-title {
    color: #000;
    font-size: 20px;
    margin: 30px 0 20px;
    font-weight: 300;
}

.enter-box {
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
}

.enter-item {
    margin-right: 20px;
}

.tabs {
    width: fit-content;
    margin: 0 0 20px 5px;
}
</style>
