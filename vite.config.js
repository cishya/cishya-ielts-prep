import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        // Disable proxy errors from crashing the dev server — backend may not always be running
        configure: (proxy) => {
          proxy.on('error', () => {}); // suppress proxy errors silently
        },
      },
    },
  },
})
