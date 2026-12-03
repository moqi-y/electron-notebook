<template>
    <div ref="root" class="theme-picker">
        <button
            class="shirt"
            type="button"
            title="主题配色"
            aria-label="主题配色"
            :aria-expanded="open"
            @click="open = !open"
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                    d="M8.2 5.2 6.2 3.6 3 6.6l2.1 2.1L6.4 7.6V20h11.2V7.6l1.3 1.1L21 6.6l-3.2-3-2 1.6a4.2 4.2 0 0 1-7.6 0Z"
                />
            </svg>
        </button>
        <div v-if="open" class="panel" role="dialog" aria-label="选择主题">
            <div class="panel-title">主题配色</div>
            <button
                v-for="theme in themes"
                :key="theme.id"
                type="button"
                class="option"
                :class="{ active: theme.id === themeStore.id }"
                @click="themeStore.setTheme(theme.id)"
            >
                <span class="swatches" aria-hidden="true">
                    <i v-for="color in theme.swatches" :key="color" :style="{ background: color }" />
                </span>
                <span class="copy">
                    <span class="name">{{ theme.name }}</span>
                    <span class="desc">{{ theme.desc }}</span>
                </span>
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { themes, useThemeStore } from '../theme/themes'

const themeStore = useThemeStore()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

onClickOutside(root, () => {
    open.value = false
})
</script>

<style scoped>
.theme-picker {
    position: relative;
}

.shirt {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
}

.shirt:hover,
.shirt[aria-expanded='true'] {
    background: var(--bg-hover);
    color: var(--accent);
}

.shirt svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linejoin: round;
}

.panel {
    position: absolute;
    left: 0;
    bottom: 44px;
    width: 268px;
    padding: 12px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--bg-card);
    box-shadow: var(--shadow);
    z-index: 30;
}

.panel-title {
    margin: 2px 4px 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
}

.option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px;
    border: 1px solid transparent;
    border-radius: 10px;
    background: transparent;
    text-align: left;
    cursor: pointer;
    color: inherit;
    font: inherit;
}

.option + .option {
    margin-top: 4px;
}

.option:hover {
    background: var(--bg-hover);
}

.option.active {
    border-color: var(--accent);
    background: var(--accent-soft);
}

.swatches {
    display: flex;
    flex-shrink: 0;
}

.swatches i {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1px solid rgba(44, 62, 80, 0.12);
}

.swatches i + i {
    margin-left: -4px;
}

.copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.name {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
}

.desc {
    font-size: 12px;
    color: var(--text-muted);
    line-height: 1.4;
}
</style>
