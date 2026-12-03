<template>
    <div v-if="visible" class="overlay" @click="close">
        <div class="dialog" role="dialog" aria-labelledby="delete-kb-title" @click.stop>
            <h3 id="delete-kb-title">删除知识库</h3>
            <p class="warn">
                将永久删除知识库「{{ name }}」以及其中的全部文档，删除后无法恢复。
            </p>
            <p class="hint">请输入知识库名称以确认：</p>
            <p class="name">{{ name }}</p>
            <el-input v-model="typed" placeholder="请输入知识库名称" @keyup.enter="confirm" />
            <p v-if="typed && !matched" class="mismatch">名称不一致</p>
            <div class="actions">
                <button type="button" class="cancel" @click="close">取消</button>
                <button type="button" class="danger" :disabled="!matched" @click="confirm">确认删除</button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
    visible: boolean
    name: string
}>()

const emit = defineEmits<{
    (e: 'update:visible', value: boolean): void
    (e: 'confirm'): void
}>()

const typed = ref('')
const matched = computed(() => typed.value.trim() === props.name.trim() && props.name.trim().length > 0)

watch(
    () => props.visible,
    (open) => {
        if (open) typed.value = ''
    }
)

const close = () => emit('update:visible', false)

const confirm = () => {
    if (!matched.value) return
    emit('confirm')
    close()
}
</script>

<style scoped>
.overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(20, 16, 28, 0.45);
}

.dialog {
    width: 420px;
    max-width: calc(100vw - 32px);
    padding: 22px 24px 18px;
    border-radius: 12px;
    background: var(--bg-card);
    color: var(--text);
    box-shadow: var(--shadow);
}

h3 {
    margin: 0 0 12px;
    font-size: 16px;
    font-weight: 600;
}

.warn {
    margin: 0 0 12px;
    font-size: 14px;
    line-height: 1.6;
    color: #d4564e;
}

.hint {
    margin: 0 0 6px;
    font-size: 13px;
    color: var(--text-secondary);
}

.name {
    margin: 0 0 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--bg-hover);
    font-size: 14px;
    font-weight: 600;
}

.mismatch {
    margin: 6px 0 0;
    font-size: 12px;
    color: #d4564e;
}

.actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}

.cancel,
.danger {
    border: none;
    border-radius: 8px;
    padding: 8px 14px;
    font: inherit;
    font-size: 14px;
    cursor: pointer;
}

.cancel {
    background: var(--bg-hover);
    color: var(--text);
}

.danger {
    background: #d4564e;
    color: #fff;
}

.danger:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}
</style>
