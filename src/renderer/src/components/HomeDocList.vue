<template>
    <div class="list">
        <div class="list-bg" v-for="item in 10" :key="item">
            <div class="list-item">
                <div class="list-item-title">
                    <div class="list-item-icon">
                        <FcDocument size="24" />
                    </div>
                    <span>设置段落对齐方式的快捷方法操作指南</span>
                </div>
                <div class="list-item-desc">
                    <span>学习资料</span>
                </div>
                <div class="list-item-desc">
                    <span>2026-07-16</span>
                </div>
                <div class="list-item-option">
                    <el-popover placement="bottom-start" trigger="click">
                        <template #reference>
                            <EpMoreFilled size="12"/>
                        </template>
                        <div class="opt-list">
                           <!-- 收藏 -->
                            <div>
                                <EpStar size="16" color="#ff513b"/>
                                <span>收藏</span>
                            </div>
                            <!-- 删除 -->
                            <div>
                                <EpBrush size="16" style="rotate: 180deg;"/>
                                <span>移除记录</span>
                            </div>
                        </div>
                    </el-popover>
                </div>
            </div>

        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { FcDocument} from 'vue-icons-plus/fc';
import { EpMoreFilled,EpStar, EpBrush} from 'vue-icons-plus/ep'

import type { PopoverInstance } from 'element-plus'

const buttonRef = ref()
const popoverRef = ref<PopoverInstance>()
const onClickOutside = () => {
    console.info('点击了外部')
    popoverRef.value?.hide()
}
</script>

<style scoped>
.list {
    width: 100%;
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

    &:hover .list-item-option {
        visibility: visible;
    }
}

.list-bg :hover {
    background-color: #eee;
}

.list-item-title {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    opacity: 0.8;
    cursor: pointer;
}

.list-item-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    opacity: 1;
}

.list-item-desc {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100px;
    height: 50px;
    opacity: 0.5;
}

.list-item-option {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100px;
    height: 50px;
    opacity: 0.5;
    cursor: pointer;
    visibility: hidden;
}
.opt-list{
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-around;
    height: 60px;
    opacity: 0.9;
    cursor: pointer;
    visibility: visible;
}
.opt-list div{
    width: 100%;
    display: flex;
    align-items: center;
    padding: 4px 2px;
}

.opt-list div span{
    width: 100%;
    margin-left: 4px;
}
.opt-list div:hover{
    background-color: #eee;
}
</style>