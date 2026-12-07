import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { resolve } from 'path'

const project = resolve('.')
const root = resolve(project, 'src/renderer')
const server = await createServer({
  root,
  configFile: false,
  server: { port: 5173, strictPort: false },
  resolve: {
    alias: {
      '@renderer': resolve(project, 'src/renderer/src'),
      '@assets': resolve(project, 'src/renderer/src/assets'),
      '@views': resolve(project, 'src/renderer/src/views'),
      '@components': resolve(project, 'src/renderer/src/components'),
      '@store': resolve(project, 'src/renderer/src/store'),
    },
  },
  plugins: [
    vue(),
    AutoImport({ resolvers: [ElementPlusResolver()] }),
    Components({ resolvers: [ElementPlusResolver()] }),
  ],
})
await server.listen()
server.printUrls()
