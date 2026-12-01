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
    // GitHub Codespaces opens the dev server on https://<codespace>-5173.app.github.dev
    allowedHosts: ['.app.github.dev'],
    // With VITE_API_BASE_URL=/api/v1 (Codespaces), API calls go to the dev server and are
    // forwarded to Spring Boot, because the browser cannot reach localhost:8080 there.
    // Same origin for the browser, so no CORS setup is needed.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
