import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// FiveM's NUI browser (CEF) loads the page from a nui:// origin, so every
// asset reference must be relative and the bundle must land in ../html,
// which is what fxmanifest.lua serves.
export default defineConfig({
  base: './',
  plugins: [vue(), tailwindcss()],
  build: {
    outDir: '../html',
    emptyOutDir: true,
    target: 'chrome103',
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/hud.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
