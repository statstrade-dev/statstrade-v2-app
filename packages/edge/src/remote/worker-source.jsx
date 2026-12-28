import * as kernel from '@statstrade/edge/remote/kernel.jsx'

import * as runtime from '@statstrade/edge/lib/xt/db/node/runtime.jsx'

import * as client_base from '@statstrade/edge/lib/xt/db/node/client-base.jsx'

import * as proxy_supabase from '@statstrade/edge/lib/xt/db/node/proxy-supabase.jsx'

import * as proxy_util from '@statstrade/edge/lib/xt/db/node/proxy-util.jsx'

import * as browser from '@statstrade/edge/lib/xt/substrate/transport-browser.jsx'

// statsui.edge.remote.worker-source/createWorkerSource [10] 
export function createWorkerSource(worker_url){
  return {
    "create_fn":function (listener){
        if((typeof globalThis.statstradeWorkerSource) == "function"){
          return globalThis.statstradeWorkerSource(worker_url,{
            "type":"module",
            "name":process.env.NEXT_PUBLIC_SHAREDWORKER_NAME || "statstrade-shared-worker"
          },listener,kernel.createLocalSource);
        }
        return kernel.createLocalSource(listener);
      }
  };
}

// statsui.edge.remote.worker-source/connectNode [19] 
export async function connectNode(client,config,worker_url){
  runtime.init_server_proxy(
    client,
    {"init_proxy_handlers":[proxy_supabase.init_proxy_handlers]}
  );
  let connection = await browser.connect_sharedworker(client,{
    "transport_id":"worker",
    "source":createWorkerSource(worker_url)
  });
  proxy_util.set_default_transport(client,connection["transport_id"]);
  try{
    let init = await client_base.kernel_init(client,config,{},{},{});
    return {"connection":connection,"init":init};
  }
  catch(error){
    await browser.disconnect(connection);
    throw error;
  }
}