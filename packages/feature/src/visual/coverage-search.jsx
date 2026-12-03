import {Search,X} from '@tamagui/lucide-icons'

import Link from 'next/link'

import React from 'react'

// statstrade-web.feature.visual.coverage-search/publicSearchRpc [3] 
export function publicSearchRpc(name,body,signal){
  return fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/rpc/" + name,{
    "method":"POST",
    "credentials":"omit",
    "signal":signal,
    "headers":{
        "apikey":process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        "Content-Type":"application/json",
        "Content-Profile":"stats_rpc",
        "Accept-Profile":"stats_rpc"
      },
    "body":JSON.stringify(body)
  }).then(async function (response){
    let result = await response.json().catch(function (){
      return null;
    });
    if((name == "web_knowledge_hub") && (response.status == 404) && result && (result.code == "PGRST202") && body.m && (body.m.op == "search")){
      let params = {
        "q":body.m.q,
        "subject":body.m.subject,
        "region":body.m.region,
        "limit":8,
        "status":"all"
      };
      let [issues,forecasts] = await Promise.all([
        publicSearchRpc(
              "web_civic_snapshot",
              {"page_key":"issues","org_id":null,"params":params},
              signal
            ),
        publicSearchRpc(
              "web_civic_snapshot",
              {"page_key":"forecasts","org_id":null,"params":params},
              signal
            )
      ]);
      let rows = [];
      (forecasts.questions || []).forEach(function (row){
        rows.push({
          "href":"/topics/" + encodeURIComponent(row.id),
          "title":row.title,
          "detail":row.description || row.summary || "",
          "kind":"Forecast"
        });
      });
      (issues.issues || []).forEach(function (row){
        rows.push({
          "href":"/research/" + encodeURIComponent(row.shortcode || row.id),
          "title":row.title,
          "detail":row.summary,
          "kind":"Storyline"
        });
      });
      return {"items":rows.slice(0,8)};
    }
    if(!response.ok || (result == null)){
      throw new Error("Search is unavailable. Try again.");
    }
    return result;
  });
}

// statstrade-web.feature.visual.coverage-search/clearSearchParams [19] 
export function clearSearchParams(query){
  let next = Object.assign({},query);
  ["q","subject","region","offset"].forEach(function (key){
    delete(next[key]);
  });
  return next;
}

// statstrade-web.feature.visual.coverage-search/clearSearchFilter [23] 
export function clearSearchFilter(query,key){
  let next = Object.assign({},query);
  delete(next[key]);
  delete(next.offset);
  return next;
}

// statstrade-web.feature.visual.coverage-search/CoverageSearch [28] 
export function CoverageSearch({
  query,
  setQuery,
  open,
  setOpen,
  choose,
  preview,
  subject = "",
  region = "",
  clearFilters,
  clearFilter
}){
  let root = React.useRef(null);
  let q = query.trim();
  let [remote,setRemote] = React.useState({"query":"","rows":[],"loading":false,"error":null});
  let [active,setActive] = React.useState(-1);
  let [retry,setRetry] = React.useState(0);
  React.useEffect(function (){
    let outside = function (event){
      if(root.current && !root.current.contains(event.target)){
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown",outside);
    return function (){
      document.removeEventListener("pointerdown",outside);
    };
  },[]);
  React.useEffect(function (){
    setActive(-1);
    if(!open || preview || (q.length < 2)){
      setRemote({"query":q,"rows":[],"loading":false,"error":null});
      return;
    }
    let live = true;
    let controller = new AbortController();
    let timeout = null;
    setRemote({"query":q,"rows":[],"loading":true,"error":null});
    let timer = setTimeout(function (){
      timeout = setTimeout(function (){
        controller.abort();
      },10000);
      publicSearchRpc(
        "web_knowledge_hub",
        {"m":{"op":"search","q":q,"subject":subject,"region":region}},
        controller.signal
      ).then(function (result){
        if(live){
          let rows = (Array.isArray(result.items) ? result.items : []).filter(function (row){
            return row.href && row.title;
          }).slice(0,8);
          setRemote({"query":q,"rows":rows,"loading":false,"error":null});
        }
      }).catch(function (){
        if(live){
          setRemote({
            "query":q,
            "rows":[],
            "loading":false,
            "error":"Search is unavailable. Try again."
          });
        }
      }).finally(function (){
        clearTimeout(timeout);
      });
    },220);
    return function (){
      live = false;
      clearTimeout(timer);
      clearTimeout(timeout);
      controller.abort();
    };
  },[q,retry,preview,open,subject,region]);
  let current = remote.query == q;
  let rows = (open && current) ? remote.rows : [];
  let params = new URLSearchParams({"q":q});
  if(subject){
    params.set("subject",subject);
  }
  if(region){
    params.set("region",region);
  }
  let searchHref = "/research?" + params.toString();
  React.useEffect(function (){
    let option = (active >= 0) && document.getElementById("st-topic-option-" + active);
    if(option){
      option.scrollIntoView({"block":"nearest"});
    }
  },[active]);
  return (
    <div
      ref={root}
      className="st-header-topic-search"
      onBlur={function (event){
          if(!event.currentTarget.contains(event.relatedTarget)){
            setOpen(false);
          }
        }}>
      <span className="st-topic-search-icon" aria-hidden={true}><Search size={17} strokeWidth={1.8}/></span>
      {subject ? (
        <span className="st-search-filter">
          <span className="st-search-filter__label">{subject}</span>
          <button
            type="button"
            className="st-search-filter__remove"
            aria-label={"Remove subject filter: " + subject}
            title={"Remove " + subject + " filter"}
            onClick={function (){
                clearFilter("subject");
              }}><X size={12} strokeWidth={1.8} aria-hidden={true}/>
          </button>
        </span>) : null}
      {region ? (
        <span className="st-search-filter">
          <span className="st-search-filter__label">{region}</span>
          <button
            type="button"
            className="st-search-filter__remove"
            aria-label={"Remove area filter: " + region}
            title={"Remove " + region + " filter"}
            onClick={function (){
                clearFilter("region");
              }}><X size={12} strokeWidth={1.8} aria-hidden={true}/>
          </button>
        </span>) : null}
      <input
        role="combobox"
        aria-label="Search storylines and topics"
        placeholder={subject ? ("Search " + subject + "…") : "Search…"}
        aria-expanded={open}
        aria-autocomplete="list"
        autoComplete="off"
        value={query}
        type="search"
        aria-haspopup="listbox"
        aria-controls="st-topic-results"
        maxLength={200}
        aria-activedescendant={(open && (active >= 0) && (active < rows.length)) ? ("st-topic-option-" + active) : null}
        onKeyDown={function (event){
            if(event.key == "Escape"){
              event.preventDefault();
              event.stopPropagation();
              setOpen(false);
              setActive(-1);
            }
            if((event.key == "ArrowDown") || (event.key == "ArrowUp")){
              event.preventDefault();
              setOpen(true);
              if(rows.length > 0){
                setActive(
                  (event.key == "ArrowDown") ? active + 1 : ((active <= 0) ? (rows.length - 1) : (active - 1))
                );
              }
            }
            if((event.key == "Enter") && !event.nativeEvent.isComposing && (q.length >= 2)){
              event.preventDefault();
              choose(
                (open && (active >= 0) && (active < rows.length)) ? rows[active].href : searchHref
              );
            }
          }}
        onChange={function (event){
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
        onFocus={function (){
            setOpen(true);
          }}/>
      {(clearFilters && (query || subject || region)) ? (
        <button
          type="button"
          className="st-search-clear"
          aria-label="Clear search and filters"
          title="Clear search and filters"
          onClick={clearFilters}><X size={14} strokeWidth={1.8} aria-hidden={true}/>
        </button>) : null}
      {open ? (
        <div className="st-topic-autocomplete">
          <p role="status" className="st-search-status" aria-live="polite">
            {preview ? "Search is available on live pages." : ((q.length < 2) ? "Type at least two characters to find storylines and topics." : ((!current || remote.loading) ? "Searching…" : (remote.error ? remote.error : ((rows.length > 0) ? (rows.length + ((rows.length == 1) ? " result found" : " results found")) : "No matching published storylines or topics."))))}
          </p>
          {(current && remote.error) ? (
            <button
              type="button"
              className="st-secondary-button"
              onClick={function (){
                  setRetry(retry + 1);
                }}>Retry search
            </button>) : null}
          <div
            id="st-topic-results"
            role="listbox"
            aria-label="Topic suggestions"
            className="st-search-results">
            {rows.map(function (row,index){
              return (
                <Link
                  role="option"
                  tabIndex={-1}
                  key={row.href}
                  onMouseDown={function (event){
                      if(event.button == 0){
                        event.preventDefault();
                      }
                    }}
                  onMouseMove={function (){
                      setActive(index);
                    }}
                  id={"st-topic-option-" + index}
                  aria-selected={active == index}
                  onClick={function (event){
                      if(!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)){
                        event.preventDefault();
                        choose(row.href);
                      }
                    }}
                  href={row.href}
                  prefetch={false}>
                  <span className="st-search-result-copy">
                    <strong>{row.title}</strong>
                    <small className="st-search-result-kind">{(row.kind == "Issue") ? "Storyline" : row.kind}</small>
                    {row.detail ? (
                      <small>{row.detail}</small>) : null}
                  </span>
                </Link>);
            })}
          </div>
          {(q.length >= 2) ? (
            <Link
              className="st-search-all"
              href={searchHref}
              prefetch={false}
              onClick={function (event){
                  if(!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)){
                    event.preventDefault();
                    choose(searchHref);
                  }
                }}>{"Search storylines and topics for “" + q + "” →"}
            </Link>) : null}
        </div>) : null}
    </div>);
}