import * as worker_source from '@statstrade/edge/remote/worker-source.jsx'

import * as runtime from '@statstrade/edge/lib/xt/db/node/runtime.jsx'

import * as common from '@statstrade/edge/substrate/common.jsx'

import * as substrate from '@statstrade/edge/lib/xt/substrate.jsx'

// statsui.edge.substrate.worker/SubstrateContext [14] 
export var SubstrateContext = common.SubstrateContext;

// statsui.edge.substrate.worker/pageSpaceId [16] 
export function pageSpaceId(scope_id,page_id){
  return (scope_id.startsWith("web-main/") ? "" : "statstrade-superadmin/") + scope_id + "/" + page_id;
}

// statsui.edge.substrate.worker/createWorkerSource [21] 
export function createWorkerSource(worker_url){
  return worker_source.createWorkerSource(worker_url);
}

// statsui.edge.substrate.worker/createConfig [24] 
export function createConfig(token,actor_id){
  let actor = actor_id || "GUEST";
  let config = common.createConfig("memory",{});
  config["common"] = {"id":"db/common/" + actor};
  config["primary"]["id"] = ("db/primary/" + actor);
  config["caching"]["id"] = ("db/caching/" + actor);
  if(token){
    config["primary"]["defaults"]["token"] = token;
  }
  return config;
}

// statsui.edge.substrate.worker/initNode [39] 
export async function initNode(client_id,worker_url,config){
  let client = substrate.node_create({"id":client_id || "statstrade-superadmin-client"});
  let node_config = config || createConfig(null,null);
  let state = await worker_source.connectNode(
    client,
    node_config,
    worker_url || "/workers/web.sharedworker.js"
  );
  return {
    "client":client,
    "config":node_config,
    "state":state,
    "scope-id":client_id,
    "backend":"worker",
    "closed":false
  };
}

// statsui.edge.substrate.worker/closeNode [55] 
export async function closeNode(resource){
  if(resource && !resource["closed"]){
    resource["closed"] = true;
    await runtime.sharedworker_disconnect(resource["state"]);
  }
  return true;
}

// statsui.edge.substrate.worker/useSubstrateContext [63] 
export function useSubstrateContext(){
  return common.useSubstrateContext();
}

// statsui.edge.substrate.worker/useSubstrateNode [69] 
export function useSubstrateNode(options){
  return common.useSubstrateNode(options,initNode,closeNode);
}

// statsui.edge.substrate.worker/SubstrateProvider [75] 
export function SubstrateProvider({children,options}){
  return common.SubstrateProvider(children,options,initNode,closeNode);
}