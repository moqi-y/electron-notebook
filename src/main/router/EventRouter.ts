// main/router/EventRouter.ts
import { EventRoute } from './EventRoute';

export class EventRouter {
    private routes: EventRoute[] = [];

    addRoutes(routes: EventRoute[]) {
        this.routes.push(...routes);
    }

    async route(data: { name: string; payload?: any }) {
        const route = this.routes.find(r => r.name === data.name);
        if (route) {
            try {
                return await route.action(data.payload);
            } catch (error: any) {
                throw new Error(`执行路由 ${data.name} 失败: ${error.message}`);
            }
        } else {
            throw new Error(`未找到路由: ${data.name}`);
        }
    }
}