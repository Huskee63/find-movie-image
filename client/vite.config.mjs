import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite dev server proxy configuration to forward `/api` requests
// to the backend server running on http://localhost:3000
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
