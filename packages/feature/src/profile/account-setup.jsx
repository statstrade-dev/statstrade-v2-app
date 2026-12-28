import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.profile.account-setup/useAccount [3] 
export function useAccount(enabled){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let [data,setData] = React.useState(null);
  let [error,setError] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  function request(m){
    return fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/rpc/web_onboarding_account",{
      "method":"POST",
      "headers":{
            "apikey":process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            "Authorization":"Bearer " + token,
            "Content-Type":"application/json",
            "Content-Profile":"stats_rpc"
          },
      "body":JSON.stringify({"m":m})
    }).then(async function (response){
      let body = await response.json();
      if(!response.ok){
        throw new Error({
          "handle-taken":"That handle is taken.",
          "invalid-profile":"Enter a display name and a valid handle.",
          "profile-required":"Save your profile first."
        }[body.message] || "Account setup unavailable. Please try again.");
      }
      return body;
    });
  }
  React.useEffect(function (){
    let active = true;
    setData(null);
    setError(null);
    if(enabled && token){
      request({"op":"snapshot"}).then(function (value){
        if(active){
          setData(value);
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
  },[enabled,token]);
  function save(m){
    setBusy(true);
    setError(null);
    return request(m).then(function (value){
      setData(value);
      return value;
    }).catch(function (e){
      setError(e.message);
      throw e;
    }).finally(function (){
      setBusy(false);
    });
  }
  return {
    "data":data,
    "error":error,
    "busy":busy,
    "request":request,
    "save":save,
    "token":token
  };
}

// statstrade-web.feature.profile.account-setup/ProfileStep [20] 
export function ProfileStep({account}){
  let [name,setName] = React.useState("");
  let [handle,setHandle] = React.useState("");
  let [available,setAvailable] = React.useState(null);
  React.useEffect(function (){
    if(account.data){
      setName(account.data.display_name || "");
      setHandle(account.data.handle || "");
    }
  },[account.data]);
  React.useEffect(function (){
    let active = true;
    setAvailable(null);
    let timer = setTimeout(function (){
      if(/^[a-z0-9_]{3,30}$/.test(handle)){
        account.request({"op":"handle","handle":handle}).then(function (value){
          if(active){
            setAvailable(value.available);
          }
        }).catch(function (){
          null;
        });
      }
    },350);
    return function (){
      active = false;
      clearTimeout(timer);
    };
  },[handle]);
  return (
    <form
      id="st-onboarding-profile"
      className="st-profile-setup"
      onSubmit={function (event){
          event.preventDefault();
        }}>
      <label>
        Display name
        <input
          name="display_name"
          autoComplete="nickname"
          required={true}
          maxLength={80}
          value={name}
          disabled={!account.data}
          onChange={function (e){
              setName(e.target.value);
            }}/>
      </label>
      <label>
        Handle
        <div className="st-handle-field">
          <span aria-hidden={true}>@</span>
          <input
            disabled={!account.data}
            name="handle"
            autoComplete="username"
            value={handle}
            minLength={3}
            maxLength={30}
            ariaLabel="Handle"
            onChange={function (e){
                setHandle(e.target.value.toLowerCase());
              }}
            required={true}
            pattern="[a-z0-9_]{3,30}"/>
        </div>
      </label>
      <div className="st-profile-hint" role="status">
        {(available == true) ? "Available" : ((available == false) ? "Handle taken" : "3–30 letters, numbers or underscores")}
      </div>
      <input
        type="hidden"
        name="profile_payload"
        value={JSON.stringify({"op":"profile","display_name":name,"handle":handle})}/>
    </form>);
}

// statstrade-web.feature.profile.account-setup/normalizeCode [32] 
export function normalizeCode(value){
  return Array.from(value.toUpperCase()).filter(function (char){
    return !(char == "-") && !(char.trim() == "");
  }).join("");
}

// statstrade-web.feature.profile.account-setup/InstagramStep [35] 
export function InstagramStep({account}){
  let [code,setCode] = React.useState("");
  let [status,setStatus] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let base = process.env.NEXT_PUBLIC_MESSAGING_URL || "";
  let attempts = React.useRef({});
  let controller = React.useRef(null);
  function call(path,body){
    if(!base){
      return Promise.reject(new Error("Connection unavailable"));
    }
    return fetch(base + "/v1/messaging/me/instagram" + path,{
      "method":body ? "POST" : "GET",
      "signal":controller.current && controller.current.signal,
      "headers":{
            "Authorization":"Bearer " + account.token,
            "Content-Type":"application/json",
            "Idempotency-Key":attempts.current[body ? JSON.stringify(body) : "status"] || (attempts.current[body ? JSON.stringify(body) : "status"] = crypto.randomUUID())
          },
      "body":body ? JSON.stringify(body) : null
    }).then(async function (response){
      let value = await response.json();
      if(!response.ok){
        throw new Error(value.error || "Connection unavailable");
      }
      return value;
    });
  }
  React.useEffect(function (){
    let active = true;
    controller.current = new AbortController();
    setStatus(null);
    setCode("");
    setError(null);
    attempts.current = {};
    call("",null).then(function (value){
      if(active){
        setStatus(value);
      }
    }).catch(function (e){
      if(active){
        setError(e.message);
      }
    });
    return function (){
      active = false;
      controller.current.abort();
    };
  },[account.token]);
  function disconnect(){
    setBusy(true);
    setError(null);
    call("/disconnect",{
      "connectionId":status.connectionId,
      "identityVersion":status.identityVersion
    }).then(function (value){
      setStatus(value);
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function connect(){
    setBusy(true);
    setError(null);
    call("/connect",{"code":normalizeCode(code)}).then(function (value){
      setStatus(value);
      setCode("");
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  React.useEffect(function (){
    if(!busy && !(status && status.connected) && /^[A-Z0-9]{8}$/.test(normalizeCode(code))){
      connect();
    }
  },[code]);
  return (
    <section className="st-instagram-setup">
      {(status && status.connected) ? (
        <div>
          <span className="st-connection-badge">Connected</span>
          <p>{"@" + (status.handle || status.username || "")}</p>
          <button
            type="button"
            className="st-secondary-button"
            disabled={busy}
            onClick={disconnect}>Disconnect
          </button>
        </div>) : (
        <div>
          <p>Follow @statstrade.com.au and send /connect</p>
          <div className="st-cluster">
            <a
              className="st-secondary-button"
              href="https://www.instagram.com/statstrade.com.au/"
              target="_blank"
              rel="noopener noreferrer">Open Instagram ↗
            </a>
            <button
              type="button"
              className="st-secondary-button"
              onClick={function (){
                  navigator.clipboard.writeText("/connect").catch(function (){
                    setError("Type /connect in Instagram");
                  });
                }}>Copy /connect
            </button>
          </div>
          <label>
            Connection code
            <input
              autoComplete="one-time-code"
              maxLength={19}
              placeholder="XXXX XXXX"
              value={code}
              disabled={busy}
              onChange={function (e){
                  setCode(e.target.value);
                }}/>
          </label>
          <button
            type="button"
            className="st-primary-button"
            disabled={busy || !/^[A-Z0-9]{8}$/.test(normalizeCode(code))}
            onClick={connect}>{busy ? "Connecting…" : "Connect"}
          </button>
        </div>)}
      {error ? (
        <p role="status">{error}</p>) : null}
    </section>);
}