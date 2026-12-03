const LIB='/vendor/maplibre/maplibre-gl.mjs';
const EMPTY={type:'FeatureCollection',features:[]};
export function contains(geometry,[x,y]) {
 const inRing=ring=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;};
 const polygon=rings=>inRing(rings[0])&&!rings.slice(1).some(inRing);
 return geometry.type==='Polygon'?polygon(geometry.coordinates):geometry.coordinates.some(polygon);
}
function bounds(feature){let west=180,south=90,east=-180,north=-90;const visit=value=>{if(typeof value[0]==='number'){west=Math.min(west,value[0]);east=Math.max(east,value[0]);south=Math.min(south,value[1]);north=Math.max(north,value[1]);}else value.forEach(visit);};visit(feature.geometry.coordinates);return [[west,south],[east,north]];}
export function representativePoint(feature){
 const [[w,s],[e,n]]=bounds(feature),p=[(w+e)/2,(s+n)/2];if(contains(feature.geometry,p))return p;
 let best=p,distance=Infinity;
 for(let y=1;y<20;y++)for(let x=1;x<20;x++){const q=[w+(e-w)*x/20,s+(n-s)*y/20],d=(x/20-.5)**2+(y/20-.5)**2;if(d<distance&&contains(feature.geometry,q)){best=q;distance=d;}}
 return best;
}
export function resolveLocation(geography,position){
 const state=geography.states.features.find(f=>contains(f.geometry,position));
 const region=geography.regions.features.find(f=>f.properties.state===state?.properties.id&&contains(f.geometry,position));
 return {lng:position[0],lat:position[1],state:state?.properties.id||null,region:region?.properties.id||null};
}
export function mount(container,callbacks={}) {
 let disposed=false,map,marker,library,data,loaded=false,lastFocus,reportedReady=false;
 let current={stateId:null,focusId:null,pin:null,chosen:[]};
 const abort=new AbortController();
 const observer=new ResizeObserver(()=>{if(map&&container.clientWidth&&container.clientHeight)map.resize();});observer.observe(container);
 function drop(position){callbacks.onPin?.(resolveLocation(data,position));}
 function sync(){
  if(!loaded||disposed)return;
  container.dataset.mapIdle='false';
  const state=data.states.features.find(f=>f.properties.id===current.stateId);
  const region=data.regions.features.find(f=>f.properties.id===current.focusId&&f.properties.state===current.stateId);
  map.setFilter('region-fill',null);map.setFilter('region-border',null);
  map.setPaintProperty('state-fill','fill-color',['case',['==',['get','id'],current.stateId||''],'#176a64','#e8eadf']);
  map.setPaintProperty('state-fill','fill-opacity',current.stateId?0.05:0.18);
  map.setPaintProperty('region-fill','fill-color',['case',['in',['get','id'],['literal',current.chosen||[]]],'#168071','#d9a94c']);
  if(lastFocus!==current.focusId){lastFocus=current.focusId;const feature=region||state;map.fitBounds(feature?bounds(feature):[[112,-44],[154,-10]],{padding:24,maxZoom:14,duration:0});}
  let position=current.pin&&Number.isFinite(current.pin.lng)&&Number.isFinite(current.pin.lat)?[current.pin.lng,current.pin.lat]:null;
  if(!position&&current.pin?.region){const f=data.regions.features.find(f=>f.properties.id===current.pin.region);if(f)position=representativePoint(f);}
  if(!position&&current.pin?.state){const f=data.states.features.find(f=>f.properties.id===current.pin.state);if(f)position=representativePoint(f);}
  if(position){
   if(!marker){const el=document.createElement('button');el.type='button';el.className='st-location-marker';el.setAttribute('aria-label','Location pin');const shape=document.createElement('span');shape.className='st-location-marker-shape';el.append(shape);marker=new library.Marker({element:el,anchor:'bottom',draggable:true});marker.on('dragend',()=>{const p=marker.getLngLat();drop([p.lng,p.lat]);});el.addEventListener('keydown',event=>{const offsets={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]};if(!offsets[event.key])return;event.preventDefault();const at=map.project(marker.getLngLat()),delta=offsets[event.key],p=map.unproject([at.x+delta[0],at.y+delta[1]]);marker.setLngLat(p);drop([p.lng,p.lat]);});}
   marker.setLngLat(position);if(!marker.getElement().isConnected)marker.addTo(map);
  }else if(marker){marker.remove();marker=null;}
  map.resize();map.triggerRepaint();
 }
 async function start(){
  try{
   if(!document.querySelector('link[data-place-map-css]')){const link=document.createElement('link');link.rel='stylesheet';link.href='/vendor/maplibre/maplibre-gl.css';link.dataset.placeMapCss='true';document.head.append(link);}
   const [lib,response]=await Promise.all([import(LIB),fetch('/onboarding-geography.json',{signal:abort.signal})]);
   if(!response.ok)throw Error('geography-unavailable');data=await response.json();library=lib;if(disposed)return;
   lib.setWorkerUrl('/vendor/maplibre/maplibre-gl-worker.mjs');
   // A local style ensures visible boundaries even if the basemap is offline.
   let style={version:8,sources:{},layers:[{id:'background',type:'background',paint:{'background-color':'#dce9ed'}}]};
   try{const r=await fetch('https://tiles.openfreemap.org/styles/liberty',{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(6000)])});if(r.ok)style=await r.json();}catch(error){if(disposed)return;}
   if(disposed)return;
   map=new lib.Map({container,style,center:[134,-27],zoom:3,attributionControl:false,dragRotate:false,pitchWithRotate:false,renderWorldCopies:false});
   map.touchZoomRotate.disableRotation();map.addControl(new lib.NavigationControl({showCompass:false}),'top-right');
   map.addControl(new lib.AttributionControl({compact:true,customAttribution:'Boundaries: Natural Earth · ABS ASGS 2026'}),'bottom-right');
   map.on('style.load',()=>{
    if(disposed)return;
    map.addSource('states',{type:'geojson',data:data.states});map.addSource('regions',{type:'geojson',data:data.regions||EMPTY});
    map.addLayer({id:'state-fill',type:'fill',source:'states',paint:{'fill-color':'#e8eadf','fill-opacity':0.18}});
    map.addLayer({id:'state-border',type:'line',source:'states',paint:{'line-color':'#164f54','line-width':2,'line-opacity':0.95}});
    map.addLayer({id:'region-fill',type:'fill',source:'regions',filter:['==',['get','state'],''],paint:{'fill-color':'#d9a94c','fill-opacity':0.22}});
    map.addLayer({id:'region-border',type:'line',source:'regions',filter:['==',['get','state'],''],paint:{'line-color':'#986b14','line-width':3}});
    loaded=true;sync();
   });
   function markReady(){if(disposed||reportedReady)return;reportedReady=true;container.dataset.mapReady='true';callbacks.onReady?.();}
   map.on('sourcedata',()=>{if(loaded&&!reportedReady&&map.isSourceLoaded('states')&&map.isSourceLoaded('regions')){map.once('render',markReady);map.triggerRepaint();}});
   map.on('movestart',()=>{container.dataset.mapIdle='false';});
   map.on('sourcedataloading',()=>{container.dataset.mapIdle='false';});
   map.on('idle',()=>{if(!loaded||disposed)return;container.dataset.mapIdle='true';if(!reportedReady)markReady();});
   map.on('click',event=>{if(loaded)drop([event.lngLat.lng,event.lngLat.lat]);});
   map.on('mousemove',()=>{map.getCanvas().style.cursor='crosshair';});
   map.on('error',event=>{if(!loaded&&event.error?.message?.includes('WebGL'))callbacks.onError?.();});
  }catch(error){if(!disposed)callbacks.onError?.(error);}
 }
 start();
 return {update(value){current=value;sync();},destroy(){disposed=true;abort.abort();observer.disconnect();marker?.remove();map?.remove();delete container.dataset.mapReady;}};
}
if(typeof window!=='undefined')window.StatstradePlaceMap={mount,version:"location-v2"};
