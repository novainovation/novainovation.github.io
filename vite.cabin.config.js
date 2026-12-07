import {defineConfig} from 'vite';
export default defineConfig({
  server:{host:'127.0.0.1',port:5193,strictPort:true,watch:{ignored:['**/evidence/**','**/dist*/**']}},
  build:{outDir:'dist-cabin-review',sourcemap:true,chunkSizeWarningLimit:1100,rollupOptions:{input:'cabin-review.html'}},
});
