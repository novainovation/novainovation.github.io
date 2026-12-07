/** One requested model and at most one active Garage model. Last selection wins;
 * failed/stale requests never replace the visible car. Kept renderer-independent. */
export function createGarageModels({defaultId,load,prepare=async()=>{},commit=()=>{},onState=()=>{}}) {
  let selected=defaultId,requested=defaultId,status='ready',progress=1,error=null,active=null,epoch=0,controller=null,disposed=false;
  const state=()=>({selected,requested,status,progress,error,vehicle:active?.stats||null});
  const publish=()=>onState(state());
  return {
    getState:state,
    async select(id){
      if(disposed)return false;
      const token=++epoch;controller?.abort();controller=null;requested=id;error=null;
      if(id===selected){status='ready';progress=1;publish();return true;}
      if(id===defaultId){
        const previous=active;commit(null);active=null;selected=id;status='ready';progress=1;previous?.dispose();publish();return true;
      }
      controller=new AbortController();const signal=controller.signal;let candidate=null;
      status='loading';progress=0;publish();
      try{
        // Compressed HTTP responses can report a smaller Content-Length than
        // fetch's decoded byte stream. Never show a percentage above 100%.
        candidate=await load(id,{signal,onProgress:value=>{if(token!==epoch||disposed)return;progress=Number.isFinite(value)?Math.max(0,Math.min(1,value)):null;publish();}});
        if(token!==epoch||disposed){candidate.dispose();return false;}
        status='preparing';publish();await prepare(candidate);
        if(token!==epoch||disposed){candidate.dispose();return false;}
        const previous=active;commit(candidate);active=candidate;selected=id;status='ready';progress=1;previous?.dispose();publish();return true;
      }catch(cause){
        if(candidate&&candidate!==active)candidate.dispose();
        if(token!==epoch||disposed)return false;
        status='error';error=cause.message||'Không tải được model';publish();return false;
      }finally{if(token===epoch)controller=null;}
    },
    dispose(){if(disposed)return;disposed=true;epoch++;controller?.abort();commit(null);active?.dispose();active=null;},
  };
}
