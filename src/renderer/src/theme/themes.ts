import { defineStore } from 'pinia'

export type ThemeId = 'fresh' | 'macaron' | 'focus' | 'dark'

export interface ThemePreset {
    id: ThemeId
    name: string
    desc: string
    swatches: string[]
    vars: Record<string, string>
}

const lightElement = {
    '--el-bg-color': '#ffffff',
    '--el-bg-color-page': '#f8f9fc',
    '--el-bg-color-overlay': '#ffffff',
    '--el-text-color-primary': '#2c3e50',
    '--el-text-color-regular': '#5c6b7f',
    '--el-text-color-secondary': '#8a94a6',
    '--el-text-color-placeholder': '#a8b0bd',
    '--el-border-color': '#eaecef',
    '--el-border-color-light': '#eaecef',
    '--el-border-color-lighter': '#f2f3f6',
    '--el-fill-color': '#f3f5fa',
    '--el-fill-color-light': '#f6f8fc',
    '--el-fill-color-lighter': '#fafbfd',
    '--el-fill-color-blank': '#ffffff',
    '--el-mask-color': 'rgba(44, 62, 80, 0.45)',
}

export const themes: ThemePreset[] = [
    {
        id: 'fresh',
        name: '清新活力',
        desc: '紫蓝渐变，和图标同一套颜色',
        swatches: ['#F8F9FC', '#B57BFF', '#70D6FF'],
        vars: {
            ...lightElement,
            '--bg-app': '#f8f9fc',
            '--bg-sidebar': '#ffffff',
            '--bg-card': '#ffffff',
            '--bg-paper': '#ffffff',
            '--bg-hover': '#f3f5fa',
            '--bg-active': '#f4efff',
            '--menu-active': 'linear-gradient(90deg, rgba(181, 123, 255, 0.16), rgba(112, 214, 255, 0.12))',
            '--line': '#eaecef',
            '--text': '#2c3e50',
            '--text-secondary': '#5c6b7f',
            '--text-muted': '#8a94a6',
            '--accent': '#b57bff',
            '--accent-end': '#70d6ff',
            '--accent-soft': 'rgba(181, 123, 255, 0.14)',
            '--highlight': '#b57bff',
            '--caret': '#b57bff',
            '--brand-gradient': 'linear-gradient(135deg, #b57bff 0%, #70d6ff 100%)',
            '--shadow': '0 8px 24px rgba(44, 62, 80, 0.06)',
            '--scrollbar': '#d5dae3',
            '--scrollbar-hover': '#c3cad6',
            '--card-hover-border': '#d4c2ff',
            '--el-color-primary': '#b57bff',
            '--el-color-primary-light-3': '#c79eff',
            '--el-color-primary-light-5': '#dabfff',
            '--el-color-primary-light-7': '#ecdbff',
            '--el-color-primary-light-8': '#f4e7ff',
            '--el-color-primary-light-9': '#faf3ff',
            '--el-color-primary-dark-2': '#9162cc',
            '--el-text-color-primary': '#2c3e50',
            '--el-bg-color-page': '#f8f9fc',
        },
    },
    {
        id: 'macaron',
        name: '马卡龙甜心',
        desc: '低饱和粉紫，暖一点的治愈色',
        swatches: ['#FFF8F9', '#D8B4FE', '#90E0EF', '#FFB7B2'],
        vars: {
            ...lightElement,
            '--bg-app': '#fff8f9',
            '--bg-sidebar': '#ffffff',
            '--bg-card': '#ffffff',
            '--bg-paper': '#ffffff',
            '--bg-hover': '#fff0f3',
            '--bg-active': '#e8d8ff',
            '--menu-active': '#e8d8ff',
            '--line': '#f3e6ea',
            '--text': '#4a4a4a',
            '--text-secondary': '#7a6e74',
            '--text-muted': '#a8949c',
            '--accent': '#d8b4fe',
            '--accent-end': '#90e0ef',
            '--accent-soft': 'rgba(216, 180, 254, 0.28)',
            '--highlight': '#ffb7b2',
            '--caret': '#d8b4fe',
            '--brand-gradient': 'linear-gradient(135deg, #d8b4fe 0%, #90e0ef 100%)',
            '--shadow': '0 8px 24px rgba(122, 80, 96, 0.06)',
            '--scrollbar': '#e7d5dc',
            '--scrollbar-hover': '#d8c2cb',
            '--card-hover-border': '#e8d8ff',
            '--el-color-primary': '#d8b4fe',
            '--el-color-primary-light-3': '#e4cbfe',
            '--el-color-primary-light-5': '#ebd9fe',
            '--el-color-primary-light-7': '#f3e8fe',
            '--el-color-primary-light-8': '#f7f0fe',
            '--el-color-primary-light-9': '#fbf8fe',
            '--el-color-primary-dark-2': '#c090e5',
            '--el-text-color-primary': '#4a4a4a',
            '--el-text-color-regular': '#7a6e74',
            '--el-text-color-secondary': '#a8949c',
            '--el-bg-color-page': '#fff8f9',
            '--el-border-color': '#f3e6ea',
            '--el-border-color-light': '#f3e6ea',
            '--el-fill-color': '#fff0f3',
            '--el-fill-color-light': '#fff6f8',
        },
    },
    {
        id: 'focus',
        name: '极简专注',
        desc: '几乎无彩色，把注意力留给正文',
        swatches: ['#F5F5F5', '#FAFAFA', '#8C7AE6'],
        vars: {
            ...lightElement,
            '--bg-app': '#f5f5f5',
            '--bg-sidebar': '#ffffff',
            '--bg-card': '#fafafa',
            '--bg-paper': '#fafafa',
            '--bg-hover': '#eeeeee',
            '--bg-active': '#efeff6',
            '--menu-active': '#efeff6',
            '--line': '#dddddd',
            '--text': '#222222',
            '--text-secondary': '#555555',
            '--text-muted': '#888888',
            '--accent': '#8c7ae6',
            '--accent-end': '#8c7ae6',
            '--accent-soft': 'rgba(140, 122, 230, 0.16)',
            '--highlight': '#8c7ae6',
            '--caret': '#8c7ae6',
            '--brand-gradient': '#8c7ae6',
            '--shadow': '0 8px 24px rgba(0, 0, 0, 0.04)',
            '--scrollbar': '#dddddd',
            '--scrollbar-hover': '#c8c8c8',
            '--card-hover-border': '#c8c8c8',
            '--el-color-primary': '#8c7ae6',
            '--el-color-primary-light-3': '#a99bec',
            '--el-color-primary-light-5': '#c5bcf2',
            '--el-color-primary-light-7': '#e2dcf8',
            '--el-color-primary-light-8': '#ebe7fa',
            '--el-color-primary-light-9': '#f5f3fc',
            '--el-color-primary-dark-2': '#7062b8',
            '--el-text-color-primary': '#222222',
            '--el-text-color-regular': '#555555',
            '--el-text-color-secondary': '#888888',
            '--el-bg-color-page': '#f5f5f5',
            '--el-border-color': '#dddddd',
            '--el-border-color-light': '#e6e6e6',
            '--el-fill-color': '#f0f0f0',
            '--el-fill-color-light': '#f5f5f5',
            '--el-fill-color-blank': '#fafafa',
        },
    },
    {
        id: 'dark',
        name: '极客暗黑',
        desc: '夜间护眼，紫蓝保持够亮',
        swatches: ['#1A1B26', '#9D7BEA', '#7AA2F7', '#70D6FF'],
        vars: {
            '--bg-app': '#1a1b26',
            '--bg-sidebar': '#1f2030',
            '--bg-card': '#24283b',
            '--bg-paper': '#24283b',
            '--bg-hover': '#2a2e45',
            '--bg-active': '#2e3352',
            '--menu-active': 'linear-gradient(90deg, rgba(157, 123, 234, 0.28), rgba(122, 162, 247, 0.18))',
            '--line': '#343b58',
            '--text': '#c0caf5',
            '--text-secondary': '#9aa5ce',
            '--text-muted': '#565f89',
            '--accent': '#9d7bea',
            '--accent-end': '#7aa2f7',
            '--accent-soft': 'rgba(157, 123, 234, 0.22)',
            '--highlight': '#7aa2f7',
            '--caret': '#70d6ff',
            '--brand-gradient': 'linear-gradient(135deg, #9d7bea 0%, #7aa2f7 100%)',
            '--shadow': '0 8px 24px rgba(0, 0, 0, 0.28)',
            '--scrollbar': '#343b58',
            '--scrollbar-hover': '#414868',
            '--card-hover-border': '#7aa2f7',
            '--el-color-primary': '#9d7bea',
            '--el-color-primary-light-3': '#b69def',
            '--el-color-primary-light-5': '#cebdf4',
            '--el-color-primary-light-7': '#e6ddf9',
            '--el-color-primary-light-8': '#eee8fb',
            '--el-color-primary-light-9': '#2e3352',
            '--el-color-primary-dark-2': '#7e62bb',
            '--el-bg-color': '#1a1b26',
            '--el-bg-color-page': '#1a1b26',
            '--el-bg-color-overlay': '#24283b',
            '--el-text-color-primary': '#c0caf5',
            '--el-text-color-regular': '#9aa5ce',
            '--el-text-color-secondary': '#565f89',
            '--el-text-color-placeholder': '#565f89',
            '--el-border-color': '#343b58',
            '--el-border-color-light': '#343b58',
            '--el-border-color-lighter': '#2a2e45',
            '--el-fill-color': '#2a2e45',
            '--el-fill-color-light': '#24283b',
            '--el-fill-color-lighter': '#1f2030',
            '--el-fill-color-blank': '#24283b',
            '--el-mask-color': 'rgba(10, 10, 18, 0.62)',
        },
    },
]

const STORAGE_KEY = 'nb-theme'

export function isThemeId(value: string | null): value is ThemeId {
    return themes.some((theme) => theme.id === value)
}

export function loadThemeId(): ThemeId {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isThemeId(saved) ? saved : 'fresh'
}

export function applyTheme(id: ThemeId): ThemePreset {
    const theme = themes.find((item) => item.id === id) ?? themes[0]
    const root = document.documentElement
    root.dataset.theme = theme.id
    for (const [key, value] of Object.entries(theme.vars)) {
        root.style.setProperty(key, value)
    }
    localStorage.setItem(STORAGE_KEY, theme.id)
    return theme
}

export const useThemeStore = defineStore('theme', {
    state: () => ({
        id: loadThemeId(),
    }),
    getters: {
        current: (state) => themes.find((theme) => theme.id === state.id) ?? themes[0],
    },
    actions: {
        setTheme(id: ThemeId) {
            this.id = applyTheme(id).id
        },
    },
})
