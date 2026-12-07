import { shell, BrowserWindow, screen } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../../resources/icon.png?asset'

export default class MainFrame {
    #frame: BrowserWindow | null = null;
    #width = 900;
    #height = 670;

    constructor() {
        const { width, height } = screen.getPrimaryDisplay().workAreaSize;
        this.#width = parseInt(width * 0.7 + ''),
            this.#height = parseInt(height * 0.8 + '')
    }

    create() {
        this.#frame = new BrowserWindow({
            width: this.#width,
            height: this.#height,
            minWidth: 960,
            minHeight: 640,
            show: false,
            title: '小鹿记',
            backgroundColor: '#f8f9fc',
            icon: icon,
            autoHideMenuBar: true,
            ...(process.platform === 'linux' ? { icon } : {}),
            webPreferences: {
                preload: join(__dirname, '../preload/index.js'),
                sandbox: false
            }
        })

        this.#frame.on('ready-to-show', () => {
            if (this.#frame) {
                this.#frame.show()
            }
        })

        this.#frame.on('close', (event) => {
            // 判断：如果窗口是可见的，则阻止真正关闭，改为隐藏
            if (this.#frame && this.#frame.isVisible()) {
                event.preventDefault();   // 阻止窗口销毁
                this.#frame.hide();        // 隐藏窗口（系统托盘里保留）
            }
        });

        this.#frame.webContents.setWindowOpenHandler(({ url }) => {
            // 外部链接协议白名单：只放行 http/https。
            // 富文本正文属于用户输入，如果无脑丢给 shell.openExternal，
            // 一个 file:// 或自定义协议链接就可能触发本地程序执行。
            if (/^https?:\/\//i.test(url)) {
                void shell.openExternal(url)
            } else {
                console.warn('[MainFrame] 已拦截非 http(s) 外链：', url)
            }
            return { action: 'deny' }
        })

        // HMR for renderer base on electron-vite cli.
        // Load the remote URL for development or the local html file for production.
        if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
            this.#frame.loadURL(process.env['ELECTRON_RENDERER_URL'])
        } else {
            this.#frame.loadFile(join(__dirname, '../renderer/index.html'))
        }
    }
    show() {
        const frame = this.#frame
        if (!frame) return
        if (frame.isMinimized()) frame.restore()
        frame.show()
        frame.focus()
    }
    hide() {
        if (this.#frame) {
            this.#frame.hide()
        }
    }
    destroy() {
        if (this.#frame) {
            this.#frame.destroy()
        }
    }
}

