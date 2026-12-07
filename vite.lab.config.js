import {defineConfig} from 'vite';
export default defineConfig({
  server:{host:'0.0.0.0',port:5188,strictPort:true,watch:{ignored:['**/evidence/**','**/dist-vehicle-lab/**']}},
  build:{outDir:'dist-vehicle-lab',sourcemap:true,chunkSizeWarningLimit:1100,
    rollupOptions:{input:'vehicle-lab.html'}},
});
