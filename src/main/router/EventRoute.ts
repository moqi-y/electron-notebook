// main/router/EventRoute.ts
export class EventRoute {
    name: string;          // 名字，比如 'newWinA'
    action: Function;      // 处理函数，比如 (data: any) => { ... }

    constructor(name: string, action: Function) {
        this.name = name;
        this.action = action;
    }
}