<template>
    <div v-if="visible" class="modal-overlay" @click="handleClose">
        <div class="modal-container" @click.stop>
            <div class="modal-header">
                <h3 class="modal-title">选择知识库</h3>
                <button class="close-btn" @click="handleClose">✕</button>
            </div>

            <div class="modal-body">
                <p class="hint">把新文档放到哪个知识库下？</p>

                <div v-if="loading" class="empty">加载知识库列表...</div>
                <div v-else-if="!knowledgeList.length" class="empty">
                    还没有知识库，先去左侧「新建知识库」建一个吧
                </div>
                <el-select
                    v-else
                    v-model="selectedId"
                    placeholder="请选择知识库"
                    class="select"
                    size="large"
                >
                    <el-option
                        v-for="k in knowledgeList"
                        :key="k.id"
                        :label="k.name"
                        :value="k.id"
                    />
                </el-select>
            </div>

            <div class="modal-footer">
                <button
                    class="submit-btn"
                    :class="{ disabled: !isFormValid }"
                    :disabled="!isFormValid"
                    @click="handleSubmit"
                >
                    新建文档
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

export interface KnowledgeOption {
  id: number
  name: string
}

const props = withDefaults(
  defineProps<{
    visible: boolean
    knowledgeList: KnowledgeOption[]
    loading?: boolean
  }>(),
  { loading: false }
)

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'submit', payload: { knowledgeId: number }): void
}>()

const selectedId = ref<number | null>(null)

// 打开弹窗时，如果有列表，默认选中第一个
watch(
  () => props.visible,
  (v) => {
    if (v) {
      selectedId.value = props.knowledgeList[0]?.id ?? null
    }
  }
)

const isFormValid = computed(() => selectedId.value != null)

const handleClose = () => emit('update:visible', false)

const handleSubmit = () => {
  if (!isFormValid.value || selectedId.value == null) return
  emit('submit', { knowledgeId: selectedId.value })
  handleClose()
}
</script>

<style scoped>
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
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
}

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
.close-btn:hover { color: #333; }

.modal-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.hint {
    font-size: 13px;
    color: #666;
    margin: 0;
}

.empty {
    padding: 20px;
    text-align: center;
    color: #999;
    font-size: 13px;
    background: #fafafa;
    border-radius: 4px;
}

.select {
    width: 100%;
}

.modal-footer { margin-top: 4px; }

.submit-btn {
    width: 100%;
    padding: 12px 0;
    background: linear-gradient(135deg, #b57bff 0%, #70d6ff 100%);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
}
.submit-btn:hover:not(.disabled) { background: linear-gradient(135deg, #c49bff 0%, #8de0ff 100%); }
.submit-btn.disabled { opacity: 0.7; cursor: not-allowed; }
</style>
