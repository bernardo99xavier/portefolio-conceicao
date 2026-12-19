import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Name assets by content hash only. Some images are byte-identical
        // copies (e.g. posters/story3.webp = catalogue/vermelho_M004_8.webp);
        // Rollup emits a duplicate once, under whichever name it meets first,
        // and the client and prerender builds can pick different names, so the
        // prerendered HTML pointed at files that were never emitted.
        assetFileNames: 'assets/[hash][extname]',
      },
    },
  },
})
