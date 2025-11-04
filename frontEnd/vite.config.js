
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Test configuration options here
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setupTests.js']
  },
})
