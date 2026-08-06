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
            show: false,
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

        this.#frame.webContents.setWindowOpenHandler((details) => {
            shell.openExternal(details.url)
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
        if (this.#frame) {
            this.#frame.show()
        }
    }
}

