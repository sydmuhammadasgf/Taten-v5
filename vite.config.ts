import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'

// Keep the repository flat; copy the PWA shell assets into the production output.
const staticAssets = [
  'manifest.json',
  'sw.js',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'favicon-32.png'
]

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'copy-taten-pwa-assets',
      apply: 'build',
      closeBundle() {
        mkdirSync('dist', { recursive: true })
        for (const file of staticAssets) copyFileSync(file, `dist/${file}`)
      }
    }
  ]
})
