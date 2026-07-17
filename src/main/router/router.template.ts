// main/router/router.template.ts
import { EventRoute } from './EventRoute';
import { BrowserWindow } from 'electron';
import { createTable } from '../database/createTable';

// 这里定义所有的“名字”和对应的“动作”
export const routers = [
    new EventRoute('createKonwledge', (payload) => {
        // 创建知识库的逻辑
        console.log("1111", payload);
        createTable()
    }),
    
    new EventRoute('newWinB', (payload) => {
        // 处理创建B窗口的逻辑
        console.log('创建B窗口', payload);
        const win = new BrowserWindow({ width: 400, height: 300 });
        win.loadURL('https://example.com/b');
    }),

    new EventRoute('saveFile', (payload) => {
        // 处理保存文件的逻辑
        console.log('保存文件', payload);
        // ... 文件操作代码
    }),
];