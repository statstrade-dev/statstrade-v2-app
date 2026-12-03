import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.profile.threads-account/ThreadsAccount [3] 
export function ThreadsAccount(){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let actor = entry && entry.session && entry.session.user && entry.session.user.id;
  let scope = (actor || "guest") + ":" + (token || "");
  let current = React.useRef(scope);
  current.current = scope;
  let [state,setState] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [notice,setNotice] = React.useState(null);
  let base = "https://api.statstrade.com.au/v1/threads/member";
  function request(action){
    setBusy(true);
    setError(null);
    return fetch(base + (action ? ("/" + action) : ""),{
      "method":action ? "POST" : "GET",
      "credentials":"include",
      "headers":{"Authorization":"Bearer " + token}
    }).then(async function (response){
      let data = await response.json();
      if(!(current.current == scope)){
        return;
      }
      if(!response.ok){
        throw new Error(data.error || "Threads is unavailable.");
      }
      if(action == "connect"){
        let url = new URL(data.authorizeUrl);
        if(!((url.origin == "https://threads.com") && (url.pathname == "/oauth/authorize"))){
          throw new Error("Invalid Threads authorization link.");
        }
        window.location.assign(url.href);
        return;
      }
      setState({"scope":scope,"value":data});
      return data;
    }).catch(function (e){
      if(current.current == scope){
        setError(e.message);
      }
    }).finally(function (){
      if(current.current == scope){
        setBusy(false);
      }
    });
  }
  React.useEffect(function (){
    current.current = scope;
    setNotice(
      (new URLSearchParams(window.location.search).get("threads") == "failed") ? "Threads connection was not completed. You can try again." : null
    );
    setState(null);
    setError(null);
    if(token){
      request(null);
    }
    return function (){
      current.current = null;
    };
  },[scope]);
  let data = state && (state.scope == scope) && state.value;
  if(!token){
    return null;
  }
  return (
    <section
      id="threads-account"
      className="st-panel"
      aria-label="Threads account">
      <h2>Threads</h2>
      <p>
        Connect your Threads profile to your Statstrade account. Only basic profile access is requested.
      </p>
      {(data && data.connected) ? (
        <div>
          <p role="status">{"Connected as @" + data.username}</p>
          <button
            type="button"
            className="st-secondary-button"
            disabled={busy}
            onClick={function (){
                request("disconnect").then(function (result){
                  if(result){
                    request(null);
                  }
                });
              }}>Disconnect Threads
          </button>
        </div>) : (
        <div>
          <button
            type="button"
            className="st-primary-button"
            disabled={busy || !data || !data.available}
            onClick={function (){
                request("connect");
              }}>{busy ? "Checking…" : "Connect Threads"}
          </button>
          {(data && !data.available) ? (
            <p role="status">Threads account linking is being configured.</p>) : null}
        </div>)}
      <p>
        Forecast replies still use a one-time code to approve the points and allocation.
      </p>
      {notice ? (
        <p role="status">{notice}</p>) : null}
      {error ? (
        <p role="alert">{error}</p>) : null}
      <button
        type="button"
        className="st-secondary-button"
        disabled={busy}
        onClick={function (){
            request(null);
          }}>Refresh connection
      </button>
    </section>);
}