<template>
    <div class="nb-page settings">
        <h2>设置</h2>

        <section class="panel">
            <h3>图片存储</h3>
            <p class="hint">
                小于或等于这个大小的图片直接以 base64 写进文档；更大的图片上传到下面的图床。填 0
                表示全部走图床。
            </p>
            <label class="field">
                <span>base64 上限（KB）</span>
                <el-input-number
                    v-model="form.base64LimitKb"
                    :min="0"
                    :max="10240"
                    :step="64"
                    controls-position="right"
                />
            </label>
        </section>

        <section class="panel">
            <h3>自定义图床</h3>
            <p class="hint">写文章插入图片时，超过上限的图片会按这里的配置上传，并把返回的地址写进文档。</p>

            <label class="field">
                <span>上传地址</span>
                <el-input v-model="form.uploadUrl" placeholder="https://example.com/upload" clearable />
            </label>
            <label class="field">
                <span>文件字段名</span>
                <el-input v-model="form.fieldName" placeholder="file" />
            </label>
            <label class="field">
                <span>额外请求头</span>
                <el-input
                    v-model="form.headersText"
                    type="textarea"
                    :rows="4"
                    placeholder="每行一个，例如&#10;Authorization: Bearer token"
                />
            </label>
            <label class="field">
                <span>额外表单字段</span>
                <el-input
                    v-model="form.fieldsText"
                    type="textarea"
                    :rows="3"
                    placeholder="每行一个，例如&#10;token=xxx"
                />
            </label>
            <label class="field">
                <span>返回 JSON 中的图片地址</span>
                <el-input v-model="form.responseUrlPath" placeholder="例如 data.url；返回内容本身就是地址时可以留空" />
            </label>

            <el-button type="primary" @click="save">保存</el-button>
        </section>
    </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import {
    BASE64_LIMIT_MAX_KB,
    isHttpUrl,
    loadEditorSettings,
    parseFieldLines,
    parseHeaderLines,
    saveEditorSettings,
} from '../utils/editor-settings'

const form = reactive(loadEditorSettings())

const save = () => {
    const uploadUrl = form.uploadUrl.trim()
    if (uploadUrl && !isHttpUrl(uploadUrl)) {
        ElMessage.error('上传地址只允许 http 或 https')
        return
    }
    if (form.base64LimitKb == null || form.base64LimitKb < 0 || form.base64LimitKb > BASE64_LIMIT_MAX_KB) {
        ElMessage.error(`base64 上限需要在 0 到 ${BASE64_LIMIT_MAX_KB} KB 之间`)
        return
    }
    try {
        parseHeaderLines(form.headersText)
        parseFieldLines(form.fieldsText)
    } catch (error) {
        ElMessage.error(error instanceof Error ? error.message : String(error))
        return
    }
    saveEditorSettings({ ...form })
    Object.assign(form, loadEditorSettings())
    ElMessage.success('设置已保存')
}
</script>

<style scoped>
.settings h2 {
    margin: 0 0 20px;
    font-size: 22px;
    font-weight: 600;
}

.panel {
    max-width: 640px;
    margin-bottom: 16px;
    padding: 20px 22px;
    background: var(--bg-card);
    border: 1px solid var(--line);
    border-radius: 12px;
}

.panel h3 {
    margin: 0 0 8px;
    font-size: 16px;
}

.hint {
    margin: 0 0 16px;
    color: var(--text-muted);
    font-size: 13px;
    line-height: 1.6;
}

.field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
    color: var(--text-secondary);
    font-size: 13px;
}
</style>
