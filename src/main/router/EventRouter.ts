// main/router/EventRouter.ts
import { EventRoute } from './EventRoute';

export class EventRouter {
    // 用来存储所有分机记录的数组,例如：['newWinA', 'newWinB', 'newWinC']
    private routes: EventRoute[] = [];

    // 任务1：添加分机（注册路由）
    addRoutes(routes: EventRoute[]) {
        this.routes.push(...routes);
    }

    // 任务2：接听并转接（分发请求）
    // 当渲染进程传来 data = { name: 'newWinA', payload: {} } 时
    route(data: { name: string; payload?: any }) {
        // 在分机表里找有没有匹配的名字
        const route = this.routes.find(r => r.name === data.name);
        if (route) {
            // 找到了！执行对应的动作，并把数据传进去
            route.action(data.payload);
        } else {
            console.warn(`没有找到名为 ${data.name} 的任务`);
        }
    }
}