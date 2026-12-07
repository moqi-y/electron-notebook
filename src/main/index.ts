/**
 * Electron 主进程入口
 *
 * 📚 知识点（主进程学习向）：
 * - 主进程入口文件，运行时第一个被执行。
 * - app.whenReady() 回调里才是安全的：这时 Electron 已经初始化好，
 *   才能用 BrowserWindow、ipcMain 等 API。
 * - 启动顺序很关键：先做数据库迁移（保证表已建好）→ 再注册 IPC 路由 →
 *   最后才创建窗口（让渲染进程能立刻调到准备好的接口）。
 * - ipcMain.handle vs ipcMain.on：
 *   handle 是"请求-响应"（配 ipcRenderer.invoke，Promise 化）
 *   on 是"单向通知"（配 ipcRenderer.send）
 *   我们的业务调用都希望拿返回值，所以统一用 handle。
 */

import { app, BrowserWindow, ipcMain, Tray, Menu, dialog } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import MainFrame from './frame/MainFrame'
import { EventRouter } from './router/EventRouter'
import { routers } from './router/router.template'
import { runMigrations } from './database/migrate'
import icon from '../../resources/icon.png?asset'

// 关闭窗口只会藏到托盘，进程仍在。再点桌面快捷方式会另起进程，
// 所以这里抢单实例锁：抢不到说明已经有一个在跑，直接退出。
const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) {
  app.quit()
} else {
  boot()
}

function boot(): void {
  // 1. 初始化路由
  const router = new EventRouter()
  router.addRoutes(routers)

  // 2. 唯一的 IPC 入口（Front Controller）
  ipcMain.handle('call-main', async (_, data: { name: string; payload?: unknown }) => {
    try {
      const result = await router.route(data)
      return { success: true, data: result }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  })

  let tray: Tray
  let mainWindow: MainFrame | null = null

  // 第二个进程抢锁失败退出前，会通知这里。把已有窗口从托盘或最小化状态拉回来。
  app.on('second-instance', () => {
    mainWindow?.show()
  })

  app.whenReady().then(() => {
    // 3. 先建表 —— 保证渲染端任何 IPC 调用都能查到表
    runMigrations()

    // 4. Windows 上的应用 ID（任务栏分组、通知要用）
    electronApp.setAppUserModelId('com.electron-notebook')

    // 5. F12 打开 DevTools、Ctrl+R 刷新 等开发快捷键
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    // 6. 探活用，正式项目可删
    ipcMain.on('ping', () => console.log('pong'))

    // 7. 创建主窗口
    mainWindow = new MainFrame()
    mainWindow.create()

    // 系统托盘
    tray = new Tray(icon)
    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示主界面',
        click: () => {
          mainWindow?.show()
        }
      },
      {
        label: '退出应用',
        click: async () => {
          const frame = mainWindow
          if (!frame) return
          const response = await dialog.showMessageBox({
            type: 'question',
            title: '确认退出？',
            buttons: ['取消', '确定退出'],
            message: '确定要退出吗？请确认已保存所有数据，否则可能丢失！'
          })
          // 如果用户点了“确定退出”（返回值索引为 1），则真正关闭窗口
          if (response.response === 1) {
            frame.destroy()
            app.quit()
          }
        }
      }
    ])
    tray.setToolTip('小鹿记')
    tray.setContextMenu(contextMenu)
    tray.on('click', () => {
      mainWindow?.show()
    })

    app.on('activate', function () {
      // macOS: dock 图标被点击且没有窗口时重新创建
      if (BrowserWindow.getAllWindows().length === 0) mainWindow?.create()
    })
  })

  // 8. 所有窗口关闭时退出（macOS 除外，它惯例是保持应用活跃）
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      // darwin就是苹果macOS系统
      app.quit()
    }
  })
}
