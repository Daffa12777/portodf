import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: the same build works at a domain root (Vercel)
// and in a subfolder (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 700 }, // three.js, loaded after the page itself
})
