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

const showModal = ref(false)
const createKonwledge = () => {
    showModal.value = true
}

const handleCreate = (data: any) => {
    console.log('用户提交的数据:', data)
    let dataToMain = {
        name: 'createKonwledge',
        payload: data
    }
    // 这里执行你的接口请求，例如: api.createKnowledgeBase(data)
    window.electron.ipcRenderer.invoke('call-main', dataToMain).then((res: any) => {
        console.log('创建知识库成功:')
    }).catch((err: any) => {
        console.error('创建知识库失败:', err)
    })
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