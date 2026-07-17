<template>
    <div class="box" @click="createKonwledge">
        <el-icon size="24" color="#a1b3ff">
            <GrBook />
        </el-icon>
        <div class="title">
            <div>新建知识库</div>
            <div class="sub-title">使用知识库整理知识</div>
        </div>
    </div>
    <CreateKnowledgeModal v-model:visible="showModal" @submit="handleCreate" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GrBook } from 'vue-icons-plus/gr'
import CreateKnowledgeModal from '@components/CreateKnowledgeModal.vue'
import { ElMessage } from 'element-plus'

import { useNavbarStore } from "@store/index"

let navbarStore = useNavbarStore()

const showModal = ref(false)
const createKonwledge = () => {
    showModal.value = true
}

const handleCreate = async (data: any) => {
    console.log('用户提交的数据:', data)
    let dataToMain = {
        name: 'createKnowledge',
        payload: data
    }
    // 这里执行你的接口请求，例如: api.createKnowledgeBase(data)
    let res = await window.electron.ipcRenderer.invoke('call-main', dataToMain)
    console.log('主进程返回的数据:', res)
    if (res.data.status == 'success') {
        showModal.value = false
        ElMessage.success('知识库创建成功')
        navbarStore.knowledgeList = [...navbarStore.knowledgeList, {
            name: data.name,
            path: '/books/:id',
        }]
    }
    console.log("navbarStore.knowledgeList：",navbarStore.knowledgeList);
    
}

</script>

<style scoped>
.box {
    width: 200px;
    height: 60px;
    border: 1px solid #ccc;
    border-radius: 5px;
    display: flex;
    justify-content: space-around;
    align-items: center;
    user-select: none;
    cursor: pointer;
}

.title {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: flex-start;
    font-size: 14px;
    color: #1f1f1f;
    margin-left: -10px;
}

.sub-title {
    font-size: 12px;
    color: #0d0d0d;
    opacity: 0.7;
}
</style>