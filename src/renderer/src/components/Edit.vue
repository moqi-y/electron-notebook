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
            <Toolbar class="editor-toolbar" :editor="editorRef" :defaultConfig="toolbarConfig" mode="simple" />
            <div class="editor-body">
                <Editor style="height: 100%; overflow-y: hidden" v-model="valueHtml" :defaultConfig="editorConfig"
                    mode="default" @onCreated="handleCreated" @onChange="handleChange" />
            </div>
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
// 记录最近一次落盘 Promise，flush 时要等它，避免并发写同一篇文档
let savePromise: Promise<void> = Promise.resolve()

const hasPendingContent = (): boolean =>
    doc.value != null && valueHtml.value !== lastSavedContent

const hasPendingTitle = (): boolean =>
    doc.value != null && (titleDraft.value.trim() || '未命名文档') !== doc.value.title

/** 真正执行一次内容保存 */
const doSave = async (): Promise<void> => {
    if (!doc.value || !hasPendingContent()) return
    // 抓住 id 和内容的快照：await 期间用户可能又切了文档
    const id = doc.value.id
    const content = valueHtml.value

    saving.value = true
    try {
        const res = await api.updateDocument({ id, content })
        if (res.ok) {
            lastSavedContent = content
            savedAt.value = new Date().toLocaleTimeString()
        } else {
            ElMessage.error('保存失败：' + res.message)
        }
    } finally {
        saving.value = false
    }
}

/** 保存标题 */
const doSaveTitle = async (): Promise<void> => {
    if (!doc.value || !hasPendingTitle()) return
    const id = doc.value.id
    const title = titleDraft.value.trim() || '未命名文档'

    const res = await api.updateDocument({ id, title })
    if (res.ok) {
        doc.value.title = title
    } else {
        // 保存失败就把输入框回滚，避免界面显示的和库里不一致
        titleDraft.value = doc.value.title
        ElMessage.error(res.message)
    }
}

/**
 * 立即把待保存的内容和标题落盘。
 *
 * 自动保存是 800ms 防抖的，如果用户在这窗口内切文档 / 卸载组件 / 退出应用，
 * 这段编辑会直接丢失且没有任何提示。所以以下三个时机都要强制 flush：
 *   1. loadDocument 开头 —— 保证上一篇的内容在 valueHtml 被覆盖前存下去
 *   2. onBeforeUnmount   —— 组件销毁
 *   3. beforeunload      —— 窗口真正关闭（托盘隐藏不触发）
 */
const flush = async (): Promise<void> => {
    if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
    }

    // 等上一次在途的落盘结束
    await savePromise

    // 在途期间内容可能又变了，补一次
    if (hasPendingContent()) {
        savePromise = doSave()
        await savePromise
    }

    await doSaveTitle()
}

const loadDocument = async () => {
    // 切换文档前先冲刷上一篇，避免覆盖掉还没落盘的编辑
    await flush()

    if (props.id == null || props.id === '') {
        doc.value = null
        valueHtml.value = ''
        titleDraft.value = ''
        lastSavedContent = ''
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
        saveTimer = null
        if (hasPendingContent()) {
            savePromise = doSave()
        }
    }, 800)
}

/** 标题输入框失焦时触发（模板 @blur） */
const saveTitle = (): void => {
    void doSaveTitle()
}

// beforeunload 里没法 await，只能尽力发起一次落盘。
// 注意：窗口点关闭只是 hide 到托盘（不会触发），真正退出才会走到这里。
const handleBeforeUnload = () => {
    void flush()
}

onMounted(() => {
    void loadDocument()
    window.addEventListener('beforeunload', handleBeforeUnload)
})

watch(
    () => props.id,
    () => {
        void loadDocument()
    }
)

onBeforeUnmount(() => {
    window.removeEventListener('beforeunload', handleBeforeUnload)
    void flush()
    const editor = editorRef.value
    if (editor) editor.destroy()
})
</script>

<style scoped>
.box {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 16px 24px 12px;
    overflow: hidden;
    background: var(--bg-card);
}

.header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 10px;
    flex-shrink: 0;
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
    color: var(--text-muted);
}

.saving {
    color: var(--text-muted);
    font-size: 12px;
}

.saved {
    color: #67c23a;
    font-size: 12px;
}

.editor-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--bg-paper);
    overflow: hidden;
}

.editor-toolbar {
    border-bottom: 1px solid var(--line);
    flex-shrink: 0;
}

.editor-body {
    flex: 1;
    min-height: 0;
    height: 0;
}

.editor-body :deep(.w-e-text-container) {
    caret-color: var(--caret);
}

.editor-wrapper.disabled {
    opacity: 0.5;
    pointer-events: none;
}
</style>
