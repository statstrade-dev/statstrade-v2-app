// Select once, before application requests. Never replay requests after startup.
(function(root){
 root.statstradeWorkerSource=function(url,options,listener,createLocal){
  let active, timer, closed=false, ready=false, generation=0;
  const target={backend:'shared',postMessage(data){if(closed||!ready)throw Error('Data connection is not ready');return active.postMessage(data)},close(){if(closed)return;closed=true;generation++;clearTimeout(timer);active?.close()}};
  function local(){
   if(closed||ready)return;
   const ticket=++generation;clearTimeout(timer);active?.close();active=null;
   target.backend='local';
   try{active=createLocal(data=>{if(closed||ticket!==generation)return;if(data?.signal==='ready')ready=true;listener(data)});}catch(error){listener({signal:'error',error})}
  }
  try{
   if(typeof root.SharedWorker!=='function')throw Error('SharedWorker unavailable');
   const ticket=++generation,worker=new root.SharedWorker(url,options),port=worker.port;
   active={postMessage:data=>port.postMessage(data),close(){worker.onerror=null;port.onmessage=null;port.close()}};
   port.onmessage=event=>{if(closed||ticket!==generation)return;const data=event.data;if(!ready&&data?.signal==='error'){local();return}if(data?.signal==='ready'){ready=true;clearTimeout(timer)}listener(data)};
   const fail=()=>{if(ticket===generation)local()};
   worker.onerror=fail;port.onmessageerror=fail;port.start();timer=setTimeout(fail,5000);
  }catch{local()}
  return target;
 };
})(globalThis);
