import { createWebHashHistory, createRouter } from 'vue-router';

import Home from '@views/Home.vue';

const routes = [
    {
        path: '/',
        name: "首页",
        component: Home
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
});

// 全局前置导航守卫
router.beforeEach((to, from, next) => {
    next();
})

// 全局后置导航守卫
router.afterEach((to, from) => {
    console.log('全局后置导航守卫');
})

export default router;