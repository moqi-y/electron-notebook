<template>
    <!-- 弹窗遮罩层：只监听点击自身 -->
    <div v-if="visible" class="modal-overlay" @click="handleClose">
        <!-- 弹窗主体：阻止内部点击冒泡到遮罩层 -->
        <div class="modal-container" @click.stop>
            <!-- 头部 -->
            <div class="modal-header">
                <h3 class="modal-title">新建知识库</h3>
                <button class="close-btn" @click="handleClose">✕</button>
            </div>

            <!-- 表单内容 -->
            <div class="modal-body">
                <!-- 基本信息 -->
                <div class="form-section">
                    <div class="section-label">基本信息</div>

                    <div class="name-field">
                        <div class="form-item row-item">
                            <button type="button" class="icon-placeholder" title="选择图标" @click="showEmojis = !showEmojis">
                                <span class="book-icon">{{ formData.icon }}</span>
                            </button>
                            <el-input class="custom-el-input" v-model="formData.name" placeholder="知识库名称"
                                :input-style="{ border: 'none', boxShadow: 'none', paddingLeft: '0' }" />
                        </div>
                        <div v-if="showEmojis" class="emoji-panel">
                            <button
                                v-for="item in KNOWLEDGE_EMOJIS"
                                :key="item.emoji"
                                type="button"
                                class="emoji-item"
                                :class="{ selected: formData.icon === item.emoji }"
                                :title="item.label"
                                @click="pickEmoji(item.emoji)"
                            >
                                {{ item.emoji }}
                            </button>
                        </div>
                    </div>

                    <div class="form-item">
                        <el-input class="custom-el-textarea" v-model="formData.description" type="textarea"
                            placeholder="知识库简介（选填）" :rows="3" resize="none" />
                    </div>
                </div>

                <!-- 底部 -->
                <div class="modal-footer">
                    <button class="submit-btn" :class="{ 'disabled': !isFormValid }" :disabled="!isFormValid"
                        @click="handleSubmit">
                        新建
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { DEFAULT_KNOWLEDGE_ICON, KNOWLEDGE_EMOJIS } from '../utils/knowledge-emojis'

// 定义 Props
interface Props {
    visible: boolean
}

const props = withDefaults(defineProps<Props>(), {
    visible: false
})

// 定义 Emits
const emit = defineEmits<{
    (e: 'update:visible', value: boolean): void
    (e: 'submit', data: FormData): void
}>()

// 表单数据类型定义
interface FormData {
    name: string
    description: string
    icon: string
}

const showEmojis = ref(false)

// 表单状态
const formData = ref<FormData>({
    name: '',
    description: '',
    icon: DEFAULT_KNOWLEDGE_ICON,
})

watch(
    () => props.visible,
    (open) => {
        if (!open) return
        formData.value = { name: '', description: '', icon: DEFAULT_KNOWLEDGE_ICON }
        showEmojis.value = false
    }
)

const pickEmoji = (emoji: string) => {
    formData.value.icon = emoji
    showEmojis.value = false
}

// 表单验证：知识库名称不能为空
const isFormValid = computed(() => {
    return formData.value.name.trim().length > 0
})

// 关闭弹窗（供遮罩层和关闭按钮调用）
const handleClose = () => {
    emit('update:visible', false)
}

// 提交表单
const handleSubmit = () => {
    if (!isFormValid.value) return

    emit('submit', { ...formData.value })
    handleClose()
}
</script>

<style scoped>
/* 遮罩层 */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.4);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

/* 弹窗容器 */
.modal-container {
    background: white;
    width: 420px;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    display: flex;
    flex-direction: column;
    gap: 20px;
    animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* 头部 */
.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
}

.close-btn {
    background: transparent;
    border: none;
    font-size: 20px;
    color: #999;
    cursor: pointer;
    padding: 0;
    line-height: 1;
}

.close-btn:hover {
    color: #333;
}

/* 表单区域 */
.modal-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.form-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.section-label {
    font-size: 14px;
    font-weight: 500;
    color: #333;
}

.form-item {
    width: 100%;
}

/* 带图标的输入框容器 */
.row-item {
    display: flex;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    overflow: hidden;
    transition: border-color 0.2s;
    background-color: #fff;
}

/* 当内部 element-plus 输入框聚焦时，容器边框变色 */
.row-item:focus-within {
    border-color: var(--accent) !important;
}

.name-field {
    position: relative;
}

.icon-placeholder {
    width: 40px;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: var(--bg-hover);
    border: none;
    border-right: 1px solid var(--line);
    cursor: pointer;
    padding: 0;
}

.icon-placeholder:hover {
    background: var(--accent-soft);
}

.book-icon {
    font-size: 18px;
    line-height: 1;
}

.emoji-panel {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    z-index: 2;
    display: grid;
    grid-template-columns: repeat(6, 36px);
    gap: 4px;
    padding: 8px;
    background: var(--bg-card);
    border: 1px solid var(--line);
    border-radius: 10px;
    box-shadow: var(--shadow);
}

.emoji-item {
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 8px;
    background: transparent;
    font-size: 18px;
    cursor: pointer;
}

.emoji-item:hover,
.emoji-item.selected {
    background: var(--accent-soft);
}

/* ============================================ */
/* Element Plus 组件样式深度覆盖 (修改边框颜色)  */
/* ============================================ */

/* --------- 1. 普通 el-input --------- */
.custom-el-input {
    flex: 1;
}

.custom-el-input :deep(.el-input__wrapper) {
    box-shadow: none !important;
    /* 去除 Element 默认的边框阴影 */
    background-color: transparent;
    border-radius: 0;
}

.custom-el-input :deep(.el-input__inner) {
    font-size: 14px;
    color: #333;
    padding-left: 12px;
}

.custom-el-input :deep(.el-input__inner)::placeholder {
    color: #b0b0b0;
}

/* --------- 2. 文本域 el-input (textarea) --------- */
.custom-el-textarea :deep(.el-textarea__inner) {
    padding: 10px 12px;
    font-size: 14px;
    font-family: inherit;
    color: #333;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    transition: border-color 0.2s;
    box-shadow: none !important;
}

.custom-el-textarea :deep(.el-textarea__inner):focus {
    border-color: var(--accent) !important;
}

.custom-el-textarea :deep(.el-textarea__inner)::placeholder {
    color: #b0b0b0;
}

/* 底部按钮 */
.modal-footer {
    margin-top: 4px;
}

.submit-btn {
    width: 100%;
    padding: 12px 0;
    background: var(--brand-gradient);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
}

.submit-btn:hover:not(.disabled) {
    filter: brightness(1.06);
}

.submit-btn.disabled {
    opacity: 0.7;
    cursor: not-allowed;
}
</style>