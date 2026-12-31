import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react(), {
    name: 'local-core-fonts',
    enforce: 'pre',
    transform(css, id) {
      if (/\/dist\/(style|complete)[.]css$/.test(id))
        return css.replace(/^@import"[^"]*fonts[.]googleapis[.]com[^"]*";/, '')
    },
  }],
  build: {
    outDir: '../static',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'index.html'),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8501',
    },
  },
})
