<template>
    <el-popover placement="bottom-start" :width="200" trigger="hover">
        <template #reference>
            <div class="box">
                <el-icon size="24" color="#a1b3ff">
                    <Document />
                </el-icon>
                <div class="title">
                    <div>新建文档</div>
                    <div class="sub-title">创建新文档、小记</div>
                </div>
                <el-icon size="16">
                    <ArrowDown />
                </el-icon>
            </div>
        </template>
        <div class="pop-list">
            <div class="pop-item">
                <GrDocumentNotes size="14" color="#4ac8ff"/>
                <span>新建文档</span>
            </div>
            <div class="pop-item">
                <GrErase size="14" color="#4ac8ff"/>
                <span>新建小记</span>
            </div>
        </div>
    </el-popover>
</template>

<script setup lang="ts">
import { Document, ArrowDown } from '@element-plus/icons-vue'
import { GrDocumentNotes, GrErase } from 'vue-icons-plus/gr'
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

.pop-list {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: flex-start;
    font-size: 14px;
    color: #1f1f1f;
    user-select: none;
}

.pop-item {
    width: calc(100% - 16px);
    display: flex;
    justify-content: flex-start;
    align-items: center;
    height: 40px;
    cursor: pointer;
    padding:0 8px;
}

.pop-item span{
    margin-left: 6px;
}
.pop-item:hover {
    background-color: #f5f5f5;
    border-radius: 6px;
}

</style>