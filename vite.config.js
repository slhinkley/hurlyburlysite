import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  base: '/hurlyburlysite/',
  build: {
    rollupOptions: {
      input: {
        main:    resolve(__dirname, 'index.html'),
        setlist: resolve(__dirname, 'setlist.html'),
        press:   resolve(__dirname, 'press.html'),
      }
    }
  }
})
