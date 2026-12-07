/** Semantic anchors survive responsive content height changes. */
export const SCENE_STAGES={cabinEnd:.07,exteriorStart:.17,transformStart:.48,transformEnd:.68,runEnd:.89,departureEnd:.98};
export function sceneAnchors(maximum){
  const top=id=>document.getElementById(id)?.offsetTop||0;
  return [[0,0],[top('sector-about')*.55,.08],[top('sector-about'),.17],
    [top('sector-02'),.26],[top('sector-skills'),.34],[top('sector-03'),.42],
    [top('sector-transform'),.48],[top('sector-walk'),.68],
    [top('sector-depart'),.84],[top('sector-goals'),.98],
    [Math.min(maximum*.995,top('sector-04')),.995],[maximum,1]];
}
export function mapSceneProgress(scroll,maximum){
  const anchors=sceneAnchors(maximum),y=Math.max(0,Math.min(maximum,scroll));
  for(let i=1;i<anchors.length;i++){
    const [end,b]=anchors[i],[start,a]=anchors[i-1];
    if(y<=end)return a+(b-a)*Math.max(0,Math.min(1,(y-start)/Math.max(1,end-start)));
  }
  return 1;
}
