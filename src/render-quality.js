/** Conservative GPU budgets. Renderer names are optional hints, never required. */
export function selectRenderQuality({mobile=false,cores=4,memory=4,gpu='' }={}){
  const discrete=/NVIDIA|GeForce|Quadro|Radeon\s+(RX|PRO\s+W)/i.test(gpu);
  const high=!mobile&&discrete&&cores>=8&&memory>=8;
  const low=mobile||cores<=4||memory<=4;
  return {
    name:mobile?'mobile':high?'high':low?'economy':'balanced',
    targetFps:mobile?24:high?45:30,
    maxDpr:high?1.5:1,minDpr:mobile?.7:.75,
    maxPixels:mobile?1_048_576:high?3840*2160:low?1600*900:1920*1080,
    shadowSize:mobile?0:high?2048:low?512:1024,
    shadowEvery:high?1:low?3:2,trees:mobile?32:high?80:48,
  };
}

// Only the WebGL buffer is scaled. CSS, text and input coordinates stay
// at the native viewport size, including on high-DPI external displays.
export function renderPixelBudget(quality,width,height,deviceRatio=1){
  const cap=Math.sqrt(quality.maxPixels/(Math.max(1,width)*Math.max(1,height)));
  const start=Math.min(deviceRatio,quality.maxDpr,cap);
  return {start,floor:Math.min(quality.minDpr,start*.8)};
}

export function inspectRenderQuality(renderer,mobile){
  let gpu='';
  try{const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext)gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'';}catch{}
  return selectRenderQuality({mobile,cores:navigator.hardwareConcurrency||4,memory:navigator.deviceMemory||8,gpu});
}
