import * as impl from '@statstrade/edge/lib/xt/db/system/impl-supabase.jsx'

import * as js_ws from '@statstrade/edge/lib/js/net/ws-native.js'

import * as addon from '@statstrade/edge/lib/xt/net/addon-supabase.jsx'

import * as js_native from '@statstrade/edge/lib/js/net/http-fetch.js'

// xt.db.system.backend-supabase/provider [13] 
export function provider(){
  return {
    "create_client":create_client,
    "create_impl":impl.impl_supabase
  };
}

// xt.db.system.backend-supabase/create-client [26] 
export function create_client(defaults){
  let client = js_native.create(defaults,addon.middleware_supabase());
  client["create_ws_client"] = js_ws.create;
  return client;
}