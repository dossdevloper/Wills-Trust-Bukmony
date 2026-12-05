import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the build can be hosted anywhere (e.g. as a Zoho Creator widget later)
export default defineConfig({
  plugins: [react()],
base: "./",
  build: {
    outDir: "./Wills/app",
    emptyOutDir: true,
    // `zet pack` rejects file names of 50+ characters, so name assets by hash only
    rollupOptions: {
      output: {
        entryFileNames: "assets/[hash].js",
        chunkFileNames: "assets/[hash].js",
        assetFileNames: "assets/[hash][extname]",
      },
    },
  }
})

