import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.auth.editorial-mfa/EditorialMFA [3] 
export function EditorialMFA(){
  let entry = React.useContext(auth.AuthEntryContext);
  let [factor,setFactor] = React.useState(null);
  let [enrollment,setEnrollment] = React.useState(null);
  let [code,setCode] = React.useState("");
  let [busy,setBusy] = React.useState(false);
  let [message,setMessage] = React.useState(null);
  function call(path,body){
    return fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/" + path,{
      "method":body ? "POST" : "GET",
      "headers":{
            "apikey":process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            "Authorization":"Bearer " + (entry && entry.session && entry.session.access_token),
            "Content-Type":"application/json"
          },
      "body":body ? JSON.stringify(body) : null
    }).then(async function (res){
      let data = await res.json();
      if(!res.ok){
        throw new Error(
          "Authenticator verification failed. Check the code and try again."
        );
      }
      return data;
    });
  }
  function load(){
    setBusy(true);
    setMessage(null);
    call("user",null).then(function (user){
      let existing = (user.factors || []).find(function (f){
        return (f.factor_type == "totp") && (f.status == "verified");
      });
      setFactor(existing || null);
      if(!existing){
        setMessage(
          "No authenticator is enrolled. Set one up to protect editorial actions."
        );
      }
    }).catch(function (e){
      setMessage(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  return (
    <section className="st-panel">
      <h3>Verify editorial access</h3>
      <p>
        Imports and publication require a recent authenticator verification. This does not grant administrator permission.
      </p>
      <button disabled={busy} onClick={load}>Use an existing authenticator</button>
      {factor ? null : (
        <button
          disabled={busy}
          onClick={function (){
              setBusy(true);
              call("factors",{
                "factor_type":"totp",
                "friendly_name":"Statstrade editorial",
                "issuer":"Statstrade"
              }).then(function (data){
                setFactor(data);
                setEnrollment(data);
              }).catch(function (e){
                setMessage(e.message);
              }).finally(function (){
                setBusy(false);
              });
            }}>Set up an authenticator
        </button>)}
      {enrollment ? (
        <div>
          <p>
            Scan this QR code in your authenticator, then enter its six-digit code.
          </p>
          <img
            width={220}
            height={220}
            alt="Authenticator enrollment QR code"
            src={"data:image/svg+xml;utf8," + encodeURIComponent(enrollment.totp.qr_code)}/>
          <details>
            <summary>Manual setup key</summary>
            <code>{enrollment.totp.secret}</code>
          </details>
        </div>) : null}
      {factor ? (
        <form
          onSubmit={function (e){
              e.preventDefault();
              setBusy(true);
              setMessage(null);
              call("factors/" + factor.id + "/challenge",{}).then(function (challenge){
                return call(
                  "factors/" + factor.id + "/verify",
                  {"challenge_id":challenge.id,"code":code}
                );
              }).then(async function (session){
                await entry.upgradeSession(session);
                setEnrollment(null);
                setCode("");
                setMessage("Verified. Retry the editorial action.");
              }).catch(function (e){
                setMessage(e.message);
              }).finally(function (){
                setBusy(false);
              });
            }}>
          <label>
            Authenticator code
            <input
              value={code}
              required={true}
              minLength={6}
              maxLength={6}
              pattern="[0-9]{6}"
              inputMode="numeric"
              autoComplete="one-time-code"
              onChange={function (e){
                  setCode(e.target.value);
                }}/>
          </label>
          <button disabled={busy}>Verify code</button>
        </form>) : null}
      {message ? (
        <p role="status">{message}</p>) : null}
    </section>);
}