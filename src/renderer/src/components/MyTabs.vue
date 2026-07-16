<template>
    <div class="tabs-container">
        <div v-for="(tab, index) in tabs" :key="tab.key" class="tab-item" :class="{ active: activeKey === tab.key }"
            @click="handleTabClick(tab.key)">
            {{ tab.label }}
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 定义单个 Tab 的类型
interface TabItem {
    key: string
    label: string
}

const props = defineProps<{
    // 当前激活的 tab key
    modelValue: string
    // tab 列表
    tabs: TabItem[]
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', key: string): void
    (e: 'change', key: string): void
}>()

// 内部响应式（如果父组件没传 modelValue 时也能工作）
const internalActiveKey = ref(props.modelValue || props.tabs[0]?.key || '')

// 计算当前激活的 key
const activeKey = computed(() => props.modelValue ?? internalActiveKey.value)

// 点击 tab
const handleTabClick = (key: string) => {
    if (key === activeKey.value) return
    internalActiveKey.value = key
    emit('update:modelValue', key)
    emit('change', key)
}
</script>

<style scoped>
.tabs-container {
    display: flex;
    background-color: #f5f5f5;
    border-radius: 8px;
    padding: 4px;
    gap: 0;
}

.tab-item {
    flex: 1;
    text-align: center;
    padding: 8px 12px;
    font-size: 13px;
    color: #333;
    cursor: pointer;
    transition: all 0.2s ease;
    border-radius: 6px;
    white-space: nowrap;
}

.tab-item:hover {
    color: #666;
}

.tab-item.active {
    background-color: #ffffff;
    color: #000;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>
