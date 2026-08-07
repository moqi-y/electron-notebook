<template>
    <div class="box">
        <div class="header">
            <el-input v-if="doc" v-model="titleDraft" class="title-input" placeholder="文档标题"
                @blur="saveTitle"></el-input>
            <span v-else class="placeholder">请在左侧选择一篇文档</span>
            <span v-if="saving" class="saving">保存中...</span>
            <span v-else-if="savedAt" class="saved">已保存 {{ savedAt }}</span>
        </div>
        <div class="editor-wrapper" :class="{ disabled: !doc }">
            <Toolbar style="border-bottom: 1px solid #ccc" :editor="editorRef" :defaultConfig="toolbarConfig"
                mode="simple" />
            <Editor style="height: 80dvh; overflow-y: hidden" v-model="valueHtml" :defaultConfig="editorConfig"
            mode="default" @onCreated="handleCreated" @onChange="handleChange" />
        </div>
    </div>
</template>

<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import { onBeforeUnmount, ref, shallowRef, watch, onMounted } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { ElMessage } from 'element-plus'
import { api } from '../utils/ipc'
import type { DocumentDTO } from '../utils/types'

const props = defineProps<{ id?: string | number }>()

const editorRef = shallowRef()
const toolbarConfig = {
    // 禁用功能
     excludeKeys: ['group-video', 'group-image']
}
const editorConfig = { placeholder: '请输入内容...' }

const doc = ref<DocumentDTO | null>(null)
const valueHtml = ref('')
const titleDraft = ref('')
const saving = ref(false)
const savedAt = ref('')

// 自动保存节流：停手 800ms 后才真的发请求
let saveTimer: ReturnType<typeof setTimeout> | null = null
let lastSavedContent = ''

const loadDocument = async () => {
    if (props.id == null || props.id === '') {
        doc.value = null
        return
    }
    const res = await api.getDocument(Number(props.id))
    if (res.ok) {
        doc.value = res.data
        valueHtml.value = res.data.content
        titleDraft.value = res.data.title
        lastSavedContent = res.data.content
    } else {
        ElMessage.error(res.message)
    }
}

const handleCreated = (editor: unknown) => {
    editorRef.value = editor
}

const handleChange = () => {
    if (!doc.value) return
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
        console.log(valueHtml.value)
        if (valueHtml.value !== lastSavedContent) {
            saveContent()
        }
    }, 800)
}

const saveContent = async () => {
    if (!doc.value) return
    saving.value = true
    const res = await api.updateDocument({
        id: doc.value.id,
        content: valueHtml.value,
    })
    saving.value = false
    if (res.ok) {
        lastSavedContent = valueHtml.value
        savedAt.value = new Date().toLocaleTimeString()
    } else {
        ElMessage.error('保存失败：' + res.message)
    }
}

const saveTitle = async () => {
    if (!doc.value) return
    const newTitle = titleDraft.value.trim() || '未命名文档'
    if (newTitle === doc.value.title) return
    const res = await api.updateDocument({ id: doc.value.id, title: newTitle })
    if (res.ok) {
        doc.value.title = newTitle
    } else {
        ElMessage.error(res.message)
    }
}

onMounted(() => loadDocument())

watch(
    () => props.id,
    () => loadDocument()
)

onBeforeUnmount(() => {
    if (saveTimer) clearTimeout(saveTimer)
    const editor = editorRef.value
    if (editor) editor.destroy()
})
</script>

<style scoped>
.box {
    flex: 1;
    padding: 20px;
    height: 100vh;
    box-sizing: border-box;
    overflow: auto;
}

.header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 12px;
}

.title-input {
    max-width: 400px;
}

.title-input :deep(.el-input__wrapper) {
    box-shadow: none !important;
    font-size: 20px;
    font-weight: 600;
}

.placeholder {
    color: #999;
    /* font-size: 14px; */
}

.saving {
    color: #999;
    font-size: 12px;
}

.saved {
    color: #67c23a;
    font-size: 12px;
}

.editor-wrapper {
    border: 1px solid #ccc;
    border-radius: 4px;
    background: #fff;
}

.editor-wrapper.disabled {
    opacity: 0.5;
    pointer-events: none;
}
</style>
