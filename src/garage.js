/** Garage UI reuses the highway renderer/model: never another WebGL context. */
import { garageVehicles,garageVehicleById,DEFAULT_VEHICLE_ID } from './vehicle-catalog.js';
export { garageVehicles } from './vehicle-catalog.js';

export function initGarage({stage,showToast=()=>{}}={}){
  const root=document.querySelector('[data-garage]');if(!root||!stage)return;
  function syncViews(){const view=stage.getPerfStats().garageView;root.querySelectorAll('[data-garage-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.garageView===view)));}
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-garage-view]');if(!button)return;
    stage.setGarageView(button.dataset.garageView);syncViews();
  });
  const select=root.querySelector('[data-garage-model]'),status=root.querySelector('[data-garage-status]');
  const name=root.querySelector('[data-garage-name]'),detail=root.querySelector('[data-garage-detail]');
  const retry=root.querySelector('[data-garage-retry]'),bar=root.querySelector('[data-garage-progress]');
  stage.subscribeGarage(state=>{
    const busy=state.status==='loading'||state.status==='preparing',selected=garageVehicleById(state.selected),requested=garageVehicleById(state.requested);
    root.dataset.selected=state.selected;root.dataset.state=state.status;root.setAttribute('aria-busy',String(busy));
    select.value=busy?state.requested:state.selected;
    if(name)name.textContent=selected.name;
    if(detail)detail.textContent=selected.subtitle;
    if(status)status.textContent=state.status==='loading'?`Đang tải ${requested.name}${state.progress==null?'…':` · ${Math.round(state.progress*100)}%`}`:
      state.status==='preparing'?`Đang chuẩn bị vật liệu · ${requested.name}…`:
      state.status==='error'?`Chưa tải được ${requested.name}. Xe trước vẫn được giữ lại. ${state.error}`:
      state.selected===DEFAULT_VEHICLE_ID?'Sẵn sàng · Jesko trong cùng scene với hành trình chính.':'Sẵn sàng · xem xe trong Garage; ra khỏi chương này sẽ trở về Jesko.';
    if(bar){bar.hidden=!busy;bar.style.setProperty('--garage-progress',String(state.progress??.05));}
    if(retry)retry.hidden=state.status!=='error';
    const cabinControls=root.querySelector('[data-garage-cabin]');if(cabinControls)cabinControls.hidden=!state.vehicle?.cabin?.available;
    syncViews();
  });
  select?.addEventListener('change',event=>stage.setGarageVehicle(event.target.value));
  retry?.addEventListener('click',()=>stage.setGarageVehicle(stage.getGarageState().requested));
  window.__novaGarage=()=>{
    const state=stage.getGarageState(),perf=stage.getPerfStats();
    return {...state,view:perf.garageView,wheels:perf.garage.wheels,cabinMode:perf.garage.cabinMode,availableModels:garageVehicles.filter(v=>v.available).length,renderer:'shared-main',webglContexts:1,
      vehicleUUID:state.vehicle?.assemblyUUID||perf.vehicle?.assemblyUUID,visibleVehicleId:perf.garage.visibleVehicleId,
      loading:state.status==='loading'||state.status==='preparing'};
  };
}
