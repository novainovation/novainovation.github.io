/** One custom widget/listbox language, shared by Garage and the journey dock. */
import {garageVehicles,garageVehicleById,DEFAULT_VEHICLE_ID} from './vehicle-catalog.js';
export {garageVehicles} from './vehicle-catalog.js';

export function initGarage({stage}={}){
  const root=document.querySelector('[data-garage]');if(!root||!stage)return;
  const dock=document.createElement('div');dock.className='journey-selector';dock.setAttribute('role','group');dock.setAttribute('aria-label','Đổi xe trong toàn bộ hành trình');
  dock.innerHTML=`<span class="journey-route mono" data-route-number>ROUTE 01 / 05</span><div class="journey-selector-row"><button type="button" class="journey-step" data-vehicle-step="-1" aria-label="Xe trước">‹</button><button type="button" class="vehicle-picker journey-picker" data-garage-model aria-label="Chọn xe cho hành trình" aria-haspopup="listbox" aria-controls="garage-model-menu" aria-expanded="false"><span data-picker-name>Koenigsegg Jesko</span><span class="picker-chevron" aria-hidden="true">⌄</span></button><button type="button" class="journey-step" data-vehicle-step="1" aria-label="Xe tiếp theo">›</button><button type="button" class="journey-cabin mono" data-journey-cabin aria-label="Về đầu hành trình để xem cabin">CABIN ↗</button></div>`;
  document.body.append(dock);
  const menu=document.createElement('div');menu.id='garage-model-menu';menu.className='vehicle-menu';menu.setAttribute('role','listbox');menu.setAttribute('aria-label','Bộ sưu tập xe / chọn cung đường');menu.hidden=true;
  menu.innerHTML=`<div class="vehicle-menu-heading mono" aria-hidden="true">NOVA / SELECT YOUR DRIVE</div>${garageVehicles.map((vehicle,index)=>`<button type="button" role="option" id="vehicle-option-${index}" aria-selected="${index===0}" tabindex="-1" data-vehicle-option="${vehicle.id}"><span class="vehicle-option-number mono">${String(index+1).padStart(2,'0')}</span><span class="vehicle-option-copy"><strong>${vehicle.name}</strong><small class="mono">CABIN ATELIER · ROUTE ${String(index+1).padStart(2,'0')}</small></span><span class="vehicle-option-state mono" data-option-state>•••</span></button>`).join('')}<div class="vehicle-menu-foot mono" aria-hidden="true">↑ ↓ CHỌN · ENTER XÁC NHẬN · ESC ĐÓNG</div>`;
  document.body.append(menu);
  const pickers=[...document.querySelectorAll('[data-garage-model]')],options=[...menu.querySelectorAll('[role="option"]')];
  const status=root.querySelector('[data-garage-status]'),name=root.querySelector('[data-garage-name]'),detail=root.querySelector('[data-garage-detail]');
  const retry=root.querySelector('[data-garage-retry]'),bar=root.querySelector('[data-garage-progress]');
  let opener=null,focusIndex=0,current=stage.getGarageState(),search='',searchAt=0;
  function syncViews(){const view=stage.getPerfStats().garageView;root.querySelectorAll('[data-garage-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.garageView===view)));}
  function close({focus=false}={}){menu.hidden=true;pickers.forEach(p=>p.setAttribute('aria-expanded','false'));if(focus)opener?.focus();}
  function focusOption(index){focusIndex=(index+options.length)%options.length;options.forEach((option,i)=>option.tabIndex=i===focusIndex?0:-1);options[focusIndex].focus({preventScroll:true});}
  function open(trigger){
    if(!menu.hidden&&opener===trigger){close({focus:true});return;}
    opener=trigger;pickers.forEach(p=>p.setAttribute('aria-expanded',String(p===trigger)));menu.hidden=false;
    const rect=trigger.getBoundingClientRect(),width=Math.min(360,Math.max(290,rect.width),innerWidth-24),height=menu.offsetHeight;
    menu.style.width=`${width}px`;menu.style.left=`${Math.min(innerWidth-width-12,Math.max(12,rect.left))}px`;
    menu.style.top=`${rect.bottom+height+12<innerHeight?rect.bottom+8:Math.max(12,rect.top-height-8)}px`;
    focusOption(garageVehicles.findIndex(v=>v.id===current.requested));
  }
  async function select(id){close({focus:true});await stage.setGarageVehicle(id);}
  pickers.forEach(trigger=>{
    trigger.addEventListener('click',()=>open(trigger));
    trigger.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();open(trigger);if(event.key==='Home')focusOption(0);if(event.key==='End')focusOption(options.length-1);}});
  });
  menu.addEventListener('keydown',event=>{
    if(['ArrowDown','ArrowUp','Home','End','Escape','Tab'].includes(event.key)){
      if(event.key!=='Tab')event.preventDefault();
      if(event.key==='Escape'||event.key==='Tab'){close({focus:event.key==='Escape'});return;}
      focusOption(event.key==='Home'?0:event.key==='End'?options.length-1:focusIndex+(event.key==='ArrowDown'?1:-1));return;
    }
    if(event.key.length===1&&!event.ctrlKey&&!event.metaKey){search=performance.now()-searchAt>700?event.key:search+event.key;searchAt=performance.now();const index=garageVehicles.findIndex(v=>v.name.toLocaleLowerCase().startsWith(search.toLocaleLowerCase()));if(index>=0)focusOption(index);}
  });
  menu.addEventListener('click',event=>{const option=event.target.closest('[data-vehicle-option]');if(option)select(option.dataset.vehicleOption);});
  document.addEventListener('pointerdown',event=>{if(!menu.contains(event.target)&&!pickers.some(p=>p.contains(event.target)))close();});
  document.addEventListener('focusin',event=>{if(!menu.hidden&&!menu.contains(event.target)&&!pickers.includes(event.target))close();});
  window.addEventListener('resize',()=>close());window.addEventListener('scroll',()=>{if(!menu.hidden)close();},{passive:true});
  dock.addEventListener('click',event=>{
    const step=event.target.closest('[data-vehicle-step]');if(step){const index=garageVehicles.findIndex(v=>v.id===current.requested);select(garageVehicles[(index+Number(step.dataset.vehicleStep)+garageVehicles.length)%garageVehicles.length].id);}
    if(event.target.closest('[data-journey-cabin]')){stage.setGarageView('quarter');window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  });
  root.addEventListener('click',event=>{const button=event.target.closest('[data-garage-view]');if(button){stage.setGarageView(button.dataset.garageView);syncViews();}});
  stage.subscribeGarage(state=>{
    current=state;const busy=state.status==='loading'||state.status==='preparing',selected=garageVehicleById(state.selected),requested=garageVehicleById(state.requested);
    root.dataset.selected=state.selected;root.dataset.state=state.status;root.setAttribute('aria-busy',String(busy));
    for(const picker of pickers)picker.querySelector('[data-picker-name]').textContent=(busy?requested:selected).name;
    if(name)name.textContent=selected.name;if(detail)detail.textContent=selected.subtitle;
    if(status)status.textContent=state.status==='loading'?`Đang chuẩn bị ${requested.name}${state.progress==null?'…':` · ${Math.round(state.progress*100)}%`}. Xe hiện tại vẫn tiếp tục chạy.`:
      state.status==='preparing'?`Đang làm nóng vật liệu · ${requested.name}…`:
      state.status==='error'?`Chưa tải được ${requested.name}. Xe trước vẫn được giữ lại. ${state.error}`:
      `Sẵn sàng · xe theo bạn xuyên suốt website. ${state.preload?.ready===4?'Cả 5 cung đường đã chuẩn bị.':'Các cung đường còn lại đang được chuẩn bị nền.'}`;
    const ready=1+(state.preload?.ready||0);root.querySelector('[data-fleet-ready]').textContent=`${String(ready).padStart(2,'0')} / 05`;
    dock.querySelector('[data-route-number]').textContent=`ROUTE ${String(garageVehicles.findIndex(v=>v.id===state.selected)+1).padStart(2,'0')} / 05 · ${ready===5?'FLEET READY':ready+'/5 READY'}`;
    for(const option of options){const id=option.dataset.vehicleOption,available=id===DEFAULT_VEHICLE_ID||state.loadedIds.includes(id);option.setAttribute('aria-selected',String(id===state.selected));option.querySelector('[data-option-state]').textContent=id===state.selected?'✓':available?'READY':state.loadingIds.includes(id)?'LOAD':state.preload.failed.includes(id)?'RETRY':'•••';}
    if(bar){bar.hidden=!busy;bar.style.setProperty('--garage-progress',String(state.progress??.05));}if(retry)retry.hidden=state.status!=='error';syncViews();
  });
  retry?.addEventListener('click',()=>stage.setGarageVehicle(stage.getGarageState().requested));
  window.__novaGarage=()=>{
    const state=stage.getGarageState(),perf=stage.getPerfStats();
    return {...state,view:perf.garageView,wheels:perf.garage.wheels,cabinMode:perf.garage.cabinMode,availableModels:garageVehicles.length,renderer:'shared-main',webglContexts:1,
      vehicleUUID:perf.vehicle?.assemblyUUID,visibleVehicleId:perf.garage.visibleVehicleId,transitioning:perf.garage.transitioning,
      loading:state.status==='loading'||state.status==='preparing'};
  };
}
