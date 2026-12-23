import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

const ROUTES = [
  'cars', 'search', 'makers', 'compare', 'saved', 'finder', 'guides', 'calculators', 'electric',
  ...['cars', 'motorcycles', 'trucks', 'buses', 'vans', 'construction', 'agriculture', 'mining', 'material-handling', 'military', 'special'].map(c => `explore/${c}`),
]

// GitHub Pages answers unknown paths with a 404 status, so give the main sections a real file.
const staticRoutes: Plugin = {
  name: 'static-routes',
  apply: 'build',
  closeBundle() {
    for (const route of ROUTES) {
      mkdirSync(`dist/${route}`, { recursive: true })
      copyFileSync('dist/index.html', `dist/${route}/index.html`)
    }
  },
}

export default defineConfig({
  plugins: [react(), staticRoutes],
  base: '/',
})
