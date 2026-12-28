import Link from 'next/link'

import React from 'react'

// statstrade-web.page.account.reset-password/Page [8] 
export function Page(){
  let [token,setToken] = React.useState(null);
  let [loaded,setLoaded] = React.useState(false);
  let [busy,setBusy] = React.useState(false);
  let [done,setDone] = React.useState(false);
  let [error,setError] = React.useState(null);
  React.useEffect(function (){
    let fragment = new URLSearchParams(window.location.hash.slice(1));
    if(fragment.get("type") == "recovery"){
      setToken(fragment.get("access_token"));
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search
      );
    }
    setLoaded(true);
  },[]);
  let submit = async function (event){
    event.preventDefault();
    if(busy || !token){
      return;
    }
    let fields = new FormData(event.currentTarget);
    let password = fields.get("password");
    if(!(password == fields.get("confirmation"))){
      setError("The passwords don’t match.");
      return;
    }
    setBusy(true);
    setError(null);
    try{
      let response = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/user",{
        "method":"PUT",
        "headers":{
                "Authorization":"Bearer " + token,
                "apikey":process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
                "Content-Type":"application/json"
              },
        "body":JSON.stringify({"password":password}),
        "cache":"no-store",
        "redirect":"error"
      });
      if(response.ok){
        setToken(null);
        setDone(true);
      }
      else{
        if([401,403].includes(response.status)){
          setToken(null);
          setError("This recovery link is no longer valid.");
        }
        else{
          setError(
            "The password could not be updated. Choose another password or request a new link."
          );
        }
      }
    }
    catch(err){
      setError("The request failed. Please try again.");
    }
    finally{
      setBusy(false);
    }
  };
  return (
    <section className="st-page st-auth-gate">
      <h1>Reset your password</h1>
      {error ? (
        <p role="alert">{error}</p>) : null}
      {done ? (
        <Link href="/account/sign-in">Password updated. Sign in</Link>) : (token ? (
        <form onSubmit={submit}>
          <label>
            New password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required={true}
              minLength={8}/>
          </label>
          <label>
            Confirm password
            <input
              name="confirmation"
              type="password"
              autoComplete="new-password"
              required={true}
              minLength={8}/>
          </label>
          <button className="st-primary-button" type="submit" disabled={busy}>Update password</button>
        </form>) : (loaded ? (
        <Link href="/account/forgot-password">Request a new recovery link</Link>) : (
        <p role="status">Checking recovery link…</p>)))}
    </section>);
}

// statstrade-web.page.account.reset-password/page-model-key [49] 
Page["pageModelKey"] = "/account/reset-password";

export default Page