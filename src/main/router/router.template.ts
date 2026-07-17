// main/router/router.template.ts
import { EventRoute } from './EventRoute';
import { BrowserWindow } from 'electron';
import { createKnowledgesTable } from '../database/createTable';
import curd from '../database/crud'

export const routers = [
    // 修正拼写错误：createKonwledge -> createKnowledge
    new EventRoute('createKnowledge', async (payload) => {
        try {
            await createKnowledgesTable();
            const result = curd.add("knowledges", {
                "name": payload.name,
                "description": payload.description,
                "createdAt": new Date().toISOString(),
                "updatedAt": new Date().toISOString()
            });
            return { status: 'success', message: '知识库创建成功', data: result };
        } catch (error) {
            return { status: 'error', message: `知识库创建失败: ${error.message}` };
        }
    }),

    new EventRoute('newWinB', (payload) => {
        console.log('创建B窗口', payload);
        const win = new BrowserWindow({ width: 400, height: 300 });
        win.loadURL('https://example.com/b');
        return { status: 'success', message: '窗口创建成功' };
    }),

    new EventRoute('saveFile', (payload) => {
        console.log('保存文件', payload);
        // ... 文件操作代码
        return { status: 'success', message: '文件保存成功' };
    }),
];