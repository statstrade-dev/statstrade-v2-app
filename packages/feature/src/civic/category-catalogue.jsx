import React from 'react'

// statstrade-web.feature.civic.category-catalogue/DefaultCategories [3] 
export var DefaultCategories = [
  {"name":"Politics"},
  {"name":"Economy"},
  {"name":"Business"},
  {"name":"Housing"},
  {"name":"Infrastructure"},
  {"name":"Energy"},
  {"name":"Health"},
  {"name":"Education"},
  {"name":"Environment"}
];

// statstrade-web.feature.civic.category-catalogue/Cache [6] 
export var Cache = {"rows":DefaultCategories};

// statstrade-web.feature.civic.category-catalogue/categoryRows [7] 
export function categoryRows(data){
  if(Array.isArray(data.categories)){
    return data.categories.filter(function (row){
      return row && ((typeof row.name) == "string") && row.name.trim() && !row.archived;
    });
  }
  if(Array.isArray(data.subjects) && (data.subjects.length > 0)){
    return data.subjects.filter(function (name){
      return ((typeof name) == "string") && name.trim();
    }).map(function (name){
      return {"name":name};
    });
  }
  return DefaultCategories;
}

// statstrade-web.feature.civic.category-catalogue/useCategories [16] 
export function useCategories(){
  let [rows,setRows] = React.useState(Cache.rows);
  React.useEffect(function (){
    let alive = true;
    function load(){
      fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/rpc/web_civic_snapshot",{
        "method":"POST",
        "headers":{
                "apikey":process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
                "Content-Type":"application/json",
                "Content-Profile":"stats_rpc",
                "Accept-Profile":"stats_rpc"
              },
        "body":JSON.stringify({"page_key":"categories","org_id":null,"params":{}})
      }).then(function (response){
        if(!response.ok){
          throw new Error("Categories are unavailable.");
        }
        return response.json();
      }).then(function (data){
        if(alive){
          Cache.rows = categoryRows(data || {});
          setRows(Cache.rows);
        }
      }).catch(function (){
        null;
      });
    }
    load();
    window.addEventListener("statstrade-categories-changed",load);
    return function (){
      alive = false;
      window.removeEventListener("statstrade-categories-changed",load);
    };
  },[]);
  return rows;
}