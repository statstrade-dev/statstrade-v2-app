import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.civic.knowledge-api/rpc [3] 
export function rpc(name,args,token,signal){
  let headers = {
    "apikey":process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    "Content-Type":"application/json",
    "Content-Profile":"stats_rpc"
  };
  if(token){
    headers.Authorization = ("Bearer " + token);
  }
  return fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/rpc/" + name,{
    "method":"POST",
    "headers":headers,
    "body":JSON.stringify(args),
    "signal":signal
  }).then(async function (response){
    let result = await response.json();
    if((name == "web_knowledge_hub") && (response.status == 404) && (result.code == "PGRST202")){
      if(args.m && (args.m.op == "search")){
        let legacy = await rpc("web_civic_snapshot",{
          "page_key":"issues",
          "org_id":null,
          "params":{
                    "q":args.m.q,
                    "subject":args.m.subject,
                    "region":args.m.region,
                    "limit":8
                  }
        },token,signal);
        return {
          "available":false,
          "items":(legacy.issues || []).map(function (row){
                    return {
                      "href":"/research/" + encodeURIComponent(row.shortcode || row.id),
                      "title":row.title,
                      "detail":row.summary,
                      "kind":"Storyline"
                    };
                  })
        };
      }
      return {"available":false,"sources":[],"mine":[],"items":[]};
    }
    if(!response.ok){
      throw new Error(result.message || "Unable to load this information.");
    }
    return result;
  });
}

// statstrade-web.feature.civic.knowledge-api/useKnowledge [16] 
export function useKnowledge(target,staff = false){
  let entry = React.useContext(auth.AuthEntryContext);
  let context = React.useContext(page_api.PageContext);
  let token = entry && entry.session && entry.session.access_token;
  let actor = entry && entry.session && entry.session.user && entry.session.user.id;
  let brand = context && context.brand;
  let scope = JSON.stringify([actor,brand,staff,target]);
  let current = React.useRef(scope);
  current.current = scope;
  let [data,setData] = React.useState(null);
  let [error,setError] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let previousScope = React.useRef(null);
  let [refreshId,setRefreshId] = React.useState(0);
  React.useEffect(function (){
    let active = true;
    let controller = new AbortController();
    if(!(previousScope.current == scope)){
      previousScope.current = scope;
      setData(null);
    }
    setError(null);
    setBusy(false);
    if(staff && (!token || !brand)){
      setError("Select a publisher workspace you administer.");
      return;
    }
    rpc(
      staff ? "org_knowledge_command" : "web_knowledge_hub",
      staff ? {"org_id":brand,"m":Object.assign({"op":"snapshot"},target)} : {"m":target},
      token,
      controller.signal
    ).then(function (result){
      if(active && (current.current == scope)){
        setData(result);
      }
    }).catch(function (e){
      if(active && !(e.name == "AbortError")){
        setError(e.message);
      }
    });
    return function (){
      active = false;
      controller.abort();
    };
  },[scope,refreshId,token]);
  function command(m){
    setBusy(true);
    setError(null);
    return rpc(
      staff ? "org_knowledge_command" : "user_knowledge_command",
      staff ? {"org_id":brand,"m":m} : {"m":m},
      token,
      null
    ).then(function (result){
      if(current.current == scope){
        setRefreshId(function (old){
          return old + 1;
        });
      }
      return result;
    }).catch(function (e){
      if(current.current == scope){
        setError(e.message);
      }
      throw e;
    }).finally(function (){
      if(current.current == scope){
        setBusy(false);
      }
    });
  }
  return {
    "data":data,
    "error":error,
    "busy":busy,
    "actor":actor,
    "brand":brand,
    "token":token,
    "command":command,
    "refresh":function (){
        setRefreshId(function (old){
          return old + 1;
        });
      }
  };
}

// statstrade-web.feature.civic.knowledge-api/listText [41] 
export function listText(value){
  return (value || []).join(", ");
}

// statstrade-web.feature.civic.knowledge-api/splitList [42] 
export function splitList(value){
  return Array.from(new Set(value.split(",").map(function (item){
    return item.trim();
  }).filter(Boolean)));
}