import * as runtime from '@statstrade/edge/lib/xt/db/node/runtime.jsx'

import * as kernel_supabase from '@statstrade/edge/lib/xt/db/node/kernel-supabase.jsx'

import * as backend_supabase from '@statstrade/edge/lib/xt/db/system/backend-supabase.jsx'

import * as client_supabase from '@statstrade/edge/lib/xt/db/node/client-supabase.jsx'

import * as impl_session from '@statstrade/edge/lib/xt/db/system/impl-supabase-session.jsx'

import * as substrate from '@statstrade/edge/lib/xt/substrate.jsx'

// statsui.edge.remote.kernel/installHandlers [10] 
export function installHandlers(node){
  substrate.register_handler(node,"@statstrade-web/auth/session-set",async function (_space,args,_request,node){
    let session = args[0];
    let event_type = args[1] || "SESSION_CHANGED";
    let impl = substrate.get_service(node,"db/primary");
    if(!impl){
      throw new Error("Supabase worker service is not initialized.");
    }
    impl_session.auto_refresh_stop(impl);
    impl_session.set_session(impl,session);
    if(session){
      impl_session.auto_refresh_start(impl);
      if(!session["user"]){
        let user_response = await client_supabase.user_get(node,"db/primary",{});
        session["user"] = user_response["user"];
        impl_session.set_session(impl,session);
      }
    }
    await substrate.publish(
      node,
      "statstrade-web-auth",
      "session.changed",
      {"type":event_type,"session":session},
      {}
    );
    return session;
  },null);
  substrate.register_handler(node,"@statstrade-web/auth/graphql",async function (_space,args,_request,node){
    let query = args[0];
    let variables = args[1] || {};
    let impl = substrate.get_service(node,"db/primary");
    if(!impl){
      throw new Error("Supabase worker service is not initialized.");
    }
    let defaults = impl["client"]["defaults"];
    let session = impl_session.get_session(impl);
    let secured = defaults["secured"];
    let host = defaults["host"];
    let port = defaults["port"];
    let basepath = defaults["basepath"] || "";
    let scheme = secured ? "https://" : "http://";
    let url = scheme + host + ":" + port + basepath + "/graphql/v1";
    let token = session["access_token"] || defaults["token"] || defaults["apikey"];
    let response = await fetch(url,{
      "method":"POST",
      "headers":{
            "apikey":defaults["apikey"],
            "Authorization":"Bearer " + token,
            "Content-Type":"application/json"
          },
      "body":JSON.stringify({"query":query,"variables":variables})
    });
    let body = await response.json();
    if(!response["ok"]){
      return {"data":null,"error":body};
    }
    return body;
  },null);
  return node;
}

// statsui.edge.remote.kernel/createKernel [75] 
export function createKernel(){
  let node = substrate.node_create({});
  runtime.init_server(node,{
    "backends":{"supabase":backend_supabase.provider()},
    "init_handlers":[kernel_supabase.init_handlers]
  });
  installHandlers(node);
  return node;
}

// statsui.edge.remote.kernel/closeKernel [81] 
export function closeKernel(node){
  Object.entries(substrate.get_services(node)).forEach(function ([id,impl]){
    if(impl["client"]){
      impl_session.auto_refresh_stop(impl);
    }
    substrate.remove_service(node,id);
  });
}

// statsui.edge.remote.kernel/createLocalSource [87] 
export function createLocalSource(listener){
  let node = createKernel();
  let receive = null;
  let closed = false;
  let target = {
    "backend":"local",
    "postMessage":function (frame){
        if(closed){
          throw new Error("Data connection is closed");
        }
        return receive(structuredClone(frame),{});
      },
    "close":function (){
        if(!closed){
          closed = true;
          substrate.detach_transport(node,"page");
          closeKernel(node);
        }
      }
  };
  let send = function (frame){
    return Promise.resolve().then(function (){
      if(!closed){
        return listener(structuredClone(frame));
      }
    });
  };
  let attached = substrate.attach_transport(node,"page",{
    "send_fn":send,
    "start_fn":function (callback){
        receive = callback;
        return true;
      },
    "stop_fn":function (_){
        receive = null;
        return true;
      }
  });
  attached.then(function (){
    if(!closed){
      listener({"signal":"ready","backend":"local"});
    }
  }).catch(function (error){
    target.close();
    listener({"signal":"error","error":error});
  });
  return target;
}