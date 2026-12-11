/** Prepares a five-car fleet once, keeps inactive cars out of the render tree,
 * and makes selections transactional: the previous car stays live until ready. */
export function createGarageModels({defaultId,ids=[],load,prepare=async()=>{},onReady=()=>{},commit=()=>{},onState=()=>{}}) {
  let selected=defaultId,requested=defaultId,status='ready',progress=1,error=null,active=null,epoch=0,disposed=false;
  const cache=new Map(),loading=new Map(),loadProgress=new Map(),failed=new Map(),preparing=new Set();
  let preloadStarted=false,preloadDone=false;
  const loadedIds=()=>[...cache.keys()];
  const state=()=>({selected,requested,status,progress,error,vehicle:active?.stats||null,
    preload:{started:preloadStarted,complete:preloadDone,ready:cache.size,total:ids.length,failed:[...failed.keys()]},loadedIds:loadedIds(),
    loadingIds:[...loading.keys()]});
  const publish=()=>onState(state());

  function ensure(id){
    if(disposed)return Promise.reject(new Error('Garage đã đóng'));
    if(cache.has(id))return Promise.resolve(cache.get(id));
    if(loading.has(id))return loading.get(id).promise;
    const controller=new AbortController(),entry={controller,promise:null};
    failed.delete(id);loadProgress.set(id,0);
    entry.promise=(async()=>{
      let candidate=null;
      try{
        candidate=await load(id,{signal:controller.signal,onProgress:value=>{
          const normalized=Number.isFinite(value)?Math.max(0,Math.min(1,value)):null;
          loadProgress.set(id,normalized);
          if(requested===id&&status==='loading'){progress=normalized;publish();}
        }});
        controller.signal.throwIfAborted();
        preparing.add(id);
        if(requested===id&&status==='loading'){status='preparing';progress=null;publish();}
        await prepare(candidate,{id});controller.signal.throwIfAborted();
        cache.set(id,candidate);failed.delete(id);onReady(candidate);publish();return candidate;
      }catch(cause){
        if(candidate&&!cache.has(id))candidate.dispose();
        if(!controller.signal.aborted)failed.set(id,cause.message||'Không tải được model');
        publish();throw cause;
      }finally{loading.delete(id);loadProgress.delete(id);preparing.delete(id);publish();}
    })();
    loading.set(id,entry);publish();return entry.promise;
  }

  return {
    getState:state,
    getVehicle(id){return id===defaultId?null:cache.get(id)||null;},
    getLoadedVehicles(){return [...cache.values()];},
    async select(id){
      if(disposed)return false;
      const token=++epoch;requested=id;error=null;
      if(id===defaultId){const previous=active;commit(null,previous);active=null;selected=id;status='ready';progress=1;publish();return true;}
      status=cache.has(id)||preparing.has(id)?'preparing':'loading';progress=status==='preparing'?null:(loadProgress.get(id)??0);publish();
      try{
        const vehicle=await ensure(id);
        if(token!==epoch||disposed)return false;
        const previous=active;commit(vehicle,previous);active=vehicle;selected=id;status='ready';progress=1;publish();return true;
      }catch(cause){
        if(token!==epoch||disposed)return false;
        status='error';error=cause.message||'Không tải được model';publish();return false;
      }
    },
    async preloadAll(){
      if(disposed||preloadStarted)return;
      preloadStarted=true;publish();
      for(const id of ids){
        if(disposed)break;
        if(cache.has(id))continue;
        try{await ensure(id);}catch{/* Retain the failure for a future selection/retry. */}
      }
      preloadDone=!disposed;publish();
    },
    retry(id){failed.delete(id);return this.select(id);},
    dispose(){
      if(disposed)return;disposed=true;epoch++;
      for(const entry of loading.values())entry.controller.abort();loading.clear();
      commit(null,active);active=null;
      for(const vehicle of cache.values())vehicle.dispose();cache.clear();
    },
  };
}
