// main/router/EventRoute.ts
export type RouteAction<T = any, R = any> = (payload: T) => R | Promise<R>;

export class EventRoute<T = any, R = any> {
    name: string;
    action: RouteAction<T, R>;

    constructor(name: string, action: RouteAction<T, R>) {
        this.name = name;
        this.action = action;
    }
}