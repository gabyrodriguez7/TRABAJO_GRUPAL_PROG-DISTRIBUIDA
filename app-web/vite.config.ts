import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/metrics/app-authors': {
        target: 'http://localhost',
        rewrite: () => '/app-authors/q/metrics',
        changeOrigin: true
      },
      '/metrics/app-books': {
        target: 'http://localhost',
        rewrite: () => '/app-books/q/metrics',
        changeOrigin: true
      },
      '/metrics/app-customers': {
        target: 'http://localhost',
        rewrite: () => '/app-customers/actuator/prometheus',
        changeOrigin: true
      },
      '/metrics/traefik': {
        target: 'http://localhost:8888',
        rewrite: (path) => path.replace(/^\/metrics\/traefik/, '/metrics'),
        changeOrigin: true
      },
      '/metrics/db': {
        target: 'http://localhost:9187',
        rewrite: (path) => path.replace(/^\/metrics\/db/, '/metrics'),
        changeOrigin: true
      }
    }
  }
})
