import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.manage.messaging/MessagingSettings [3] 
export function MessagingSettings(){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let [status,setStatus] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let base = "https://api.statstrade.com.au/v1/messaging/connections/statstrade-instagram/";
  function request(action,body){
    return fetch(base + action,{
      "method":body ? "POST" : "GET",
      "credentials":"include",
      "headers":{
            "Authorization":"Bearer " + token,
            "Content-Type":"application/json"
          },
      "body":body ? JSON.stringify(body) : null
    }).then(async function (response){
      let value = await response.json();
      if(!response.ok){
        throw new Error(value.error || "Messaging is unavailable.");
      }
      return value;
    });
  }
  function refresh(){
    setBusy(true);
    setError(null);
    return request("status",null).then(function (value){
      setStatus(value);
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  React.useEffect(function (){
    let active = true;
    setStatus(null);
    setError(null);
    if(token){
      request("status",null).then(function (value){
        if(active){
          setStatus(value);
        }
      }).catch(function (e){
        if(active){
          setError(e.message);
        }
      });
    }
    return function (){
      active = false;
    };
  },[token]);
  function authorize(){
    setBusy(true);
    setError(null);
    request("authorization",{}).then(function (value){
      let destination = new URL(value.authorizationURL);
      if(!(destination.origin == "https://www.facebook.com") || !(destination.pathname == "/dialog/oauth")){
        throw new Error("Invalid authorization destination.");
      }
      window.location.assign(destination.href);
    }).catch(function (e){
      setError(e.message);
      setBusy(false);
    });
  }
  return (
    <section className="st-panel">
      <h2>Instagram messaging and publishing</h2>
      <p>@statstrade.com.au</p>
      {status ? (
        <div>
          <p role="status">{"Delivery: " + status.connection.mode}</p>
          <p>
            {status.connection.checks.authorized ? "Account authorized" : "Connect the Statstrade Facebook Page to authorize messaging."}
          </p>
          <p>
            {status.connection.checks.publishing_authorized ? "Publishing permission verified" : "Reconnect Instagram to grant publishing permission for question posts."}
          </p>
          <div className="st-settings-actions">
            <button
              type="button"
              className="st-primary-button"
              disabled={busy}
              onClick={authorize}>
              {status.connection.checks.authorized ? "Reconnect Instagram" : "Authorize Instagram"}
            </button>
            <button
              type="button"
              className="st-secondary-button"
              disabled={busy}
              onClick={refresh}>Refresh status
            </button>
          </div>
        </div>) : (
        <p role="status">
          {token ? "Checking administrator access…" : "Sign in to manage messaging."}
        </p>)}
      {error ? (
        <p role="alert">{error}</p>) : null}
    </section>);
}