import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Ce qui commence par /api part au serveur Express (port 3000).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:3000' },
  },
})
