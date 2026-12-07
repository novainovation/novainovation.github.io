import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    watch: { ignored: ['**/evidence/**','**/dist*/**','**/public/assets/3d/**/*.glb'] },
  },
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/src/vendor/three.js')) return 'three';
          if (id.endsWith('/src/vendor/animation.js')) return 'animation';
        },
      },
    },
  },
});
