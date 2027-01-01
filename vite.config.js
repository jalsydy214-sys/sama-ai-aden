import { defineConfig } from 'vite';
import legacy from '@vitejs/plugin-legacy';

export default defineConfig({
  root: 'app',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2018'
  },
  plugins: [
    legacy({
      targets: ['defaults', 'not IE 11', 'Android >= 7', 'iOS >= 12'],
      renderLegacyChunks: true
    })
  ]
});
