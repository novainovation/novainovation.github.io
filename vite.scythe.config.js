import {defineConfig} from 'vite';
import base from './vite.config.js';

// Review the actual main-site entrance without touching other projects/outputs.
export default defineConfig({
  ...base,
  server:{...base.server,host:'127.0.0.1',port:5190,strictPort:true,hmr:false},
  build:{...base.build,outDir:'dist-scythe-review',rollupOptions:{...base.build.rollupOptions,
    input:{portfolio:'index.html',scytheReview:'scythe-review.html'}}},
});
