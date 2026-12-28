import * as router from 'next/router'

import Link from 'next/link'

import * as categories from '@statstrade/feature/civic/category-catalogue.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.civic.coverage-filters/Keys [5] 
export var Keys = ["category","focus","state","council","q","view"];

// statstrade-web.feature.civic.coverage-filters/slug [6] 
export function slug(value){
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/,"-").replace(/^-|-$/,"");
}

// statstrade-web.feature.civic.coverage-filters/queryFor [8] 
export function queryFor(query){
  let result = {};
  Keys.forEach(function (key){
    let value = query[key];
    if(((typeof value) == "string") && value){
      result[key] = value;
    }
  });
  if(!result.category && ((typeof query.subject) == "string") && query.subject){
    result.category = slug(query.subject);
  }
  return result;
}

// statstrade-web.feature.civic.coverage-filters/browseReturn [16] 
export function browseReturn(value){
  if(!((typeof value) == "string") || !value.startsWith("/") || value.startsWith("//")){
    return null;
  }
  try{
    let url = new URL(value,"https://statstrade.invalid");
    if((url.origin == "https://statstrade.invalid") && (["/","/research","/topics","/areas"].includes(url.pathname) || new RegExp("^/areas/[a-zA-Z0-9_-]+$").test(url.pathname))){
      return url.pathname + url.search;
    }
  }
  catch(error){
    return null;
  }
}

// statstrade-web.feature.civic.coverage-filters/browseLink [25] 
export function browseLink(href,path){
  let origin = browseReturn(path);
  return origin ? {"pathname":href,"query":{"returnTo":origin}} : href;
}

// statstrade-web.feature.civic.coverage-filters/CoverageFilters [28] 
export function CoverageFilters({hideNavigation}){
  let route = router.useRouter();
  let api = page_api.usePageApi("areas");
  let catalogue = categories.useCategories();
  let query = queryFor(route.query);
  let areas = api.data.areas || [];
  let states = areas.filter(function (a){
    return ["state","territory"].includes(a.kind);
  });
  let councils = areas.filter(function (a){
    return (a.kind == "council") && (slug(a.parent_id) == query.state);
  });
  let invalid = (query.focus && !["federal","state","council"].includes(query.focus)) || (["state","council"].includes(query.focus) && query.state && states.length && !states.some(function (a){
    return slug(a.id) == query.state;
  })) || ((query.focus == "council") && query.council && states.length && !councils.some(function (a){
    return slug(a.id) == query.council;
  }));
  function update(key,value){
    let next = Object.assign({},query);
    if(value){
      next[key] = value;
    }
    else{
      delete(next[key]);
    }
    if((key == "focus") || (key == "state")){
      delete(next.council);
    }
    if(key == "focus"){
      delete(next.state);
    }
    route.push(
      {"pathname":route.pathname,"query":next},
      null,
      {"shallow":true}
    );
  }
  return (
    <section className="st-panel" aria-label="Coverage filters">
      {hideNavigation ? null : (
        <nav className="st-civic-tabs" aria-label="Reading views">
          <Link
            href={{"pathname":"/","query":query}}
            aria-current={(route.pathname == "/") ? "page" : null}>Dashboard
          </Link>
          <Link
            href={{"pathname":"/research","query":query}}
            aria-current={(route.pathname == "/research") ? "page" : null}>Research
          </Link>
        </nav>)}
      <div className="st-cluster">
        <label>
          Category
          <select
            value={query.category || ""}
            onChange={function (e){
                update("category",e.target.value);
              }}>
            <option value="">All categories</option>
            {catalogue.map(function (cat){
              return (
                <option key={cat.name} value={cat.slug || slug(cat.name)}>{cat.name}</option>);
            })}
          </select>
        </label>
        <label>
          Government focus
          <select
            value={query.focus || ""}
            onChange={function (e){
                update("focus",e.target.value);
              }}>
            <option value="">All coverage</option>
            <option value="federal">Federal</option>
            <option value="state">State or territory</option>
            <option value="council">Council</option>
          </select>
        </label>
        {["state","council"].includes(query.focus) ? (
          <label>
            State or territory
            <select
              value={query.state || ""}
              onChange={function (e){
                  update("state",e.target.value);
                }}>
              <option value="">Choose a state or territory</option>
              {states.map(function (a){
                return (
                  <option key={a.id} value={slug(a.id)}>{a.title}</option>);
              })}
            </select>
          </label>) : null}
        {(query.focus == "council") ? (
          <label>
            Council
            <select
              value={query.council || ""}
              disabled={!query.state}
              onChange={function (e){
                  update("council",e.target.value);
                }}>
              <option value="">Choose a council</option>
              {councils.map(function (a){
                return (
                  <option key={a.id} value={slug(a.id)}>{a.title}</option>);
              })}
            </select>
          </label>) : null}
      </div>
      {invalid ? (
        <p role="alert">Choose a valid government focus and location.</p>) : null}
    </section>);
}