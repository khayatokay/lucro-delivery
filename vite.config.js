import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',  // IMPORTANTE: caminhos relativos para o Electron carregar dist/index.html
  build: {
    outDir: 'dist',
  },
  server: {
    port: 5173,
  },
})
