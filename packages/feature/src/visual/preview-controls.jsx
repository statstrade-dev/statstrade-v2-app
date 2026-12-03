import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

// statstrade-web.feature.visual.preview-controls/isFixturePreview [4] 
export function isFixturePreview(mode,url){
  try{
    let target = new URL(url);
    return (mode == "development") && ["127.0.0.1","localhost","[::1]"].includes(target.hostname) && ["55980","55982","55986"].includes(target.port) && (target.protocol == "http:");
  }
  catch(e){
    return false;
  }
}

// statstrade-web.feature.visual.preview-controls/Styles [8] 
export var Styles = ".st-preview-controls{position:fixed;z-index:1100;bottom:80px;right:12px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 24px);padding:10px;border:1px solid #aac6c5;border-radius:10px;background:var(--statstrade-surface,#fff);color:var(--statstrade-text,#173f40);font:12px system-ui;box-shadow:0 4px 20px #0002}.st-preview-controls button{background:transparent;color:inherit;border:1px solid #aac6c5;border-radius:6px;min-height:34px;padding:5px 9px;cursor:pointer}.st-preview-controls button[aria-pressed=true]{background:#174c4d;color:white}.st-preview-controls button:disabled{opacity:.5}.st-preview-controls [role=alert]{flex-basis:100%;max-width:300px}@media(max-width:480px){.st-preview-controls{bottom:68px;gap:4px;padding:7px;font-size:11px}}";

// statstrade-web.feature.visual.preview-controls/FixtureControls [9] 
export function FixtureControls(props){
  let provided = React.useContext(auth.AuthEntryContext);
  let entry = provided || {
    "session":props.session,
    "authenticated":Boolean(props.session)
  };
  let [actors,setActors] = React.useState([]);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  React.useEffect(function (){
    if(!isFixturePreview(process.env.NODE_ENV,process.env.NEXT_PUBLIC_SUPABASE_URL)){
      return;
    }
    let controller = new AbortController();
    fetch(
      process.env.NEXT_PUBLIC_SUPABASE_URL + "/fixture-actors",
      {"signal":controller.signal,"cache":"no-store"}
    ).then(function (response){
      if(!response.ok){
        throw new Error("Preview identities are unavailable.");
      }
      return response.json();
    }).then(function (data){
      if((true == data.fixture) && Array.isArray(data.actors)){
        setActors(data.actors);
      }
    }).catch(function (){
      null;
    });
    return function (){
      controller.abort();
    };
  },[]);
  function choose(actor){
    setBusy(true);
    setError(null);
    let requested = new URLSearchParams(window.location.search);
    let target = journey.safeReturnTo(
      window.location.pathname.startsWith("/auth/") ? (requested.get("returnTo") || "/adminweb") : (window.location.pathname + window.location.search)
    );
    let run = async function (){
      try{
        if(entry && entry.authenticated){
          let result = await auth.signOut(null,{});
          if(result.error){
            throw result.error;
          }
        }
        if(actor == "guest"){
          window.location.assign("/");
          return;
        }
        let response = await fetch(
          process.env.NEXT_PUBLIC_SUPABASE_URL + "/fixture-session?actor=" + encodeURIComponent(actor),
          {"cache":"no-store"}
        );
        if(!response.ok){
          throw new Error("Unable to switch preview identity.");
        }
        let session = await response.json();
        let platform = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).port == "55982";
        let same_page = target == (window.location.pathname + window.location.search);
        sessionStorage.setItem("statstrade-return-to",target);
        window.location.assign(
          (platform ? target : journey.signInHref(target)) + "#access_token=" + encodeURIComponent(session.access_token) + "&refresh_token=" + encodeURIComponent(session.refresh_token) + "&expires_in=7200"
        );
        if(platform && same_page){
          window.location.reload();
        }
      }
      catch(e){
        setError(e.message || "Unable to switch preview identity.");
        setBusy(false);
      }
    };
    run();
  }
  let id = entry && entry.session && entry.session.user && entry.session.user.id;
  let current = actors.find(function (actor){
    return actor.user_id == id;
  });
  if(!isFixturePreview(process.env.NODE_ENV,process.env.NEXT_PUBLIC_SUPABASE_URL) || (0 == actors.length)){
    return null;
  }
  return (
    <aside
      className="st-preview-controls"
      aria-label="Local preview controls">
      <style>{Styles}</style>
      <strong>Local preview</strong>
      <span role="status">
        {current ? current.label : (id ? "Other account" : "Logged out")}
      </span>
      {["alice","bob","admin"].map(function (key){
        let actor = actors.find(function (row){
          return row.id == key;
        });
        return (
          <button
            type="button"
            key={key}
            disabled={busy || !actor}
            aria-pressed={current && (current.id == key)}
            onClick={function (){
                choose(key);
              }}>{(actor && actor.label) || key}
          </button>);
      })}
      <button
        type="button"
        disabled={busy}
        onClick={function (){
            choose("guest");
          }}>Logout
      </button>
      {error ? (
        <p role="alert">{error}</p>) : null}
    </aside>);
}

// statstrade-web.feature.visual.preview-controls/PreviewControls [53] 
export function PreviewControls(props){
  if(!(process.env.NODE_ENV == "development")){
    return null;
  }
  return React.createElement(FixtureControls,props);
}