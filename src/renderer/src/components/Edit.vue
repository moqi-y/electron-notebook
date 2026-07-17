<template>
    <div class="box">
        <div style="border: 1px solid #ccc">
            <Toolbar style="border-bottom: 1px solid #ccc" :editor="editorRef" :defaultConfig="toolbarConfig"
                mode="simple" />
            <Editor style="height: 500px; overflow-y: hidden;" v-model="valueHtml" :defaultConfig="editorConfig"
                mode="simple" @onCreated="handleCreated" />
        </div>
    </div>
</template>

<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css' // 引入 css
import { onBeforeUnmount, ref, shallowRef, onMounted, watch } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'

const editorRef = shallowRef()

const toolbarConfig = {}
const editorConfig = { placeholder: '请输入内容...' }

const props = defineProps({
    id: String
})

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
    const editor = editorRef.value
    if (editor == null) return
    editor.destroy()
})

const handleCreated = (editor) => {
    editorRef.value = editor // 记录 editor 实例，重要！
}

const valueHtml = ref('<p>hello</p>')

const getContentById = async () => {
    console.log("文章ID:", props.id)
    valueHtml.value = `<p>hello-当前文章ID:${props.id}</p>`
}

watch(props, (newVal, oldVal) => {
    console.log("props变化:", props.id)
    getContentById()
})

onMounted(() => {
    getContentById()
})

</script>

<style scoped>
.box {
    width: 400px;
    height: 500px;
    border: 1px solid #ccc;
}
</style>