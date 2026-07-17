import { createWebHashHistory, createRouter } from 'vue-router';

import Home from '@views/Home.vue';

const routes = [
    {
        path: '/',
        name: "首页",
        component: Home
    },
    {
        path:'/notes',
        name: '小记',
        component: () => import('@views/Notes.vue')
    },
    {
        path:'/stars',
        name: '收藏',
        component: () => import('@views/Stars.vue')
    },
    {
        path:'/books',
        name: '知识库',
        component: () => import('@views/Books.vue'),
        children:[
            {
                path:'/books/:id',
                name: '知识库详情',
                component: () => import('@views/BookDetail.vue')
}
        ]
    },
    {
        path:'/doc',
        name: '文档',
        component: () => import('@views/DocumentDetail.vue')
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
});

// 全局前置导航守卫
// router.beforeEach((to, from, next) => {
//     next();
// })

// 全局后置导航守卫
// router.afterEach((to, from) => {
//     console.log('全局后置导航守卫');
// })

export default router;