<template>
    <div class="home">
        <div class="box-title">开始</div>
        <div class="enter-box">
            <div class="enter-item">
                <CreateDocumentCard></CreateDocumentCard>
            </div>
            <div class="enter-item">
                <EnterCard></EnterCard>
            </div>
        </div>
        <div class="box-title">文档</div>
        <div class="document">
            <MyTabs class="tabs" v-model="activeTab" :tabs="tabList" @change="onTabChange" />
            <HomeDocList></HomeDocList>
        </div>
    </div>

</template>

<script setup lang="ts">
import { ref } from 'vue';
import CreateDocumentCard from '@components/CreateDocumentCard.vue'
import EnterCard from "@components/EnterCard.vue";
import MyTabs from '@components/MyTabs.vue';
import HomeDocList from '@components/HomeDocList.vue';


const activeTab = ref('edit')
const tabList = ref([
    { key: 'edit', label: '编辑过' },
    { key: 'view', label: '浏览过' }
])

const onTabChange = (key: string) => {
    console.log('当前切换到:', key)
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