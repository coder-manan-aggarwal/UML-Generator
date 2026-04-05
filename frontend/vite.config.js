import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/generate-uml': 'http://localhost:3001',
      '/explain-uml': 'http://localhost:3001',
      '/health': 'http://localhost:3001',
    }
  }
})