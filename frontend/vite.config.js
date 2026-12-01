import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the app from https://renuja7.github.io/novacare-hms/
  base: '/novacare-hms/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
})
