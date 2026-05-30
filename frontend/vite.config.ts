import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': { target: 'http://localhost:3000', changeOrigin: true },
      '/config': { target: 'http://localhost:3000', changeOrigin: true },
      '/send': { target: 'http://localhost:3000', changeOrigin: true },
      '/report': { target: 'http://localhost:3000', changeOrigin: true },
      '/dashboard': { target: 'http://localhost:3000', changeOrigin: true },
      '/batch-status': { target: 'http://localhost:3000', changeOrigin: true },
      '/batch-pause': { target: 'http://localhost:3000', changeOrigin: true },
      '/batch-resume': { target: 'http://localhost:3000', changeOrigin: true },
      '/batch-cancel': { target: 'http://localhost:3000', changeOrigin: true },
      '/scheduled-jobs': { target: 'http://localhost:3000', changeOrigin: true },
      '/parse-excel': { target: 'http://localhost:3000', changeOrigin: true },
      '/user': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
})
