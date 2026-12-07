import { createWebHashHistory, createRouter } from 'vue-router'
import Home from '@views/Home.vue'

const routes = [
    {
        path: '/',
        name: '首页',
        component: Home,
    },
    {
        path: '/notes',
        name: '小记',
        component: () => import('@views/Notes.vue'),
    },
    {
        path: '/stars',
        name: '收藏',
        component: () => import('@views/Stars.vue'),
    },
    {
        path: '/books',
        name: '知识库',
        component: () => import('@views/Books.vue'),
    },
    {
        // 知识库详情：/books/123
        path: '/books/:id',
        name: '知识库详情',
        component: () => import('@views/BookDetail.vue'),
        props: true,
    },
    {
        // 文档详情（兼容老链接 /doc?id=xxx，也支持 /doc/123）
        path: '/doc/:id?',
        name: '文档',
        component: () => import('@views/DocumentDetail.vue'),
    },
    {
        path: '/settings',
        name: '设置',
        component: () => import('@views/Settings.vue'),
    },
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
})

export default router
