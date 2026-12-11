/** Conservative GPU budgets. Renderer names are optional hints, never required. */
export function selectRenderQuality({mobile=false,cores=4,memory=4,gpu='' }={}){
  const discrete=/NVIDIA|GeForce|Quadro|Radeon\s+(RX|PRO\s+W)/i.test(gpu);
  const high=!mobile&&discrete&&cores>=8&&memory>=8;
  const low=mobile||cores<=4||memory<=4;
  return {
    name:mobile?'mobile':high?'high':low?'economy':'balanced',
    targetFps:mobile?24:high?45:30,
    maxDpr:high?1.5:1,minDpr:mobile?.7:.75,
    shadowSize:mobile?0:high?2048:low?512:1024,
    shadowEvery:high?1:2,trees:mobile?32:high?80:48,
  };
}

export function inspectRenderQuality(renderer,mobile){
  let gpu='';
  try{const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext)gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'';}catch{}
  return selectRenderQuality({mobile,cores:navigator.hardwareConcurrency||4,memory:navigator.deviceMemory||8,gpu});
}
