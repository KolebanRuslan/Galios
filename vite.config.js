import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  publicDir: false,
  
  css: {
    preprocessorOptions: {
      stylus: {
        additionalData: '@import "./src/styles/variables.styl"'
      }
    }
  },

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
      }
    },
    rollupOptions: {
      output: {
        entryFileNames: 'main.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'main.css';
          }
          if (assetInfo.name === 'device.png') {
            return 'device.png';
          }
          return '[name].[ext]';
        },
        manualChunks: undefined,
      }
    },
    cssMinify: true,
  },

  server: {
    port: 3000,
  }
});
