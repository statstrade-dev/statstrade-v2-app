import * as router from 'next/router'

import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.lib.auth-journey/safeReturnTo [3] 
export function safeReturnTo(value){
  if(!((typeof value) == "string") || !value.startsWith("/") || value.startsWith("//") || /[\\\\\x00-\x20]/.test(value)){
    return "/";
  }
  try{
    let parsed = new URL(value,"https://statstrade.invalid");
    if(!(parsed.origin == "https://statstrade.invalid") || [
      "/account/sign-in",
      "/account/register",
      "/account/forgot-password",
      "/account/reset-password",
      "/auth/sign-in",
      "/auth/new-account",
      "/auth/forgot-password"
    ].includes(parsed.pathname)){
      return "/";
    }
    return parsed.pathname + parsed.search + parsed.hash;
  }
  catch(e){
    return "/";
  }
}

// statstrade-web.lib.auth-journey/signInHref [9] 
export function signInHref(path){
  return "/account/sign-in?returnTo=" + encodeURIComponent(safeReturnTo(path));
}

// statstrade-web.lib.auth-journey/storedTarget [10] 
export function storedTarget(fallback){
  try{
    return safeReturnTo(
      sessionStorage.getItem("statstrade-return-to") || fallback || "/"
    );
  }
  catch(e){
    return fallback || "/";
  }
}

// statstrade-web.lib.auth-journey/authHref [12] 
export function authHref(prefix,screen){
  return auth.authHref(prefix,screen) + "?returnTo=" + encodeURIComponent(storedTarget());
}

// statstrade-web.lib.auth-journey/callbackUrl [14] 
export function callbackUrl(prefix){
  let query = new URL(window.location.href).searchParams;
  let target = query.has("returnTo") ? safeReturnTo(query.get("returnTo")) : storedTarget((prefix == "/auth") ? "/adminweb" : "/");
  try{
    sessionStorage.setItem("statstrade-return-to",target);
  }
  catch(e){
    null;
  }
  return window.location.origin + ((prefix == "/auth") ? "/auth/sign-in" : signInHref(target));
}

// statstrade-web.lib.auth-journey/SignupIntentKey [19] 
export var SignupIntentKey = "statstrade-signup-intent-v2";

// statstrade-web.lib.auth-journey/clearSignupIntent [20] 
export function clearSignupIntent(){
  try{
    localStorage.removeItem(SignupIntentKey);
    localStorage.removeItem("statstrade-onboarding-pending");
  }
  catch(e){
    null;
  }
}

// statstrade-web.lib.auth-journey/markSignupIntent [22] 
export function markSignupIntent(email){
  try{
    localStorage.removeItem("statstrade-onboarding-pending");
    localStorage.setItem(SignupIntentKey,JSON.stringify({
      "email":(email || "").trim().toLowerCase(),
      "created_at":Date.now()
    }));
  }
  catch(e){
    null;
  }
}

// statstrade-web.lib.auth-journey/pendingSignupFor [25] 
export function pendingSignupFor(user){
  try{
    let intent = JSON.parse(localStorage.getItem(SignupIntentKey) || "null");
    if(!(intent && user && user.email)){
      return false;
    }
    let emailMatch = intent.email == user.email.toLowerCase();
    let newOAuthAccount = (intent.email == "") && user.created_at && (Date.parse(user.created_at) >= (intent.created_at - 30000));
    return Boolean(
      (emailMatch || newOAuthAccount) && (intent.created_at > (Date.now() - 86400000))
    );
  }
  catch(e){
    return false;
  }
}

// statstrade-web.lib.auth-journey/useReturnTo [33] 
export function useReturnTo(){
  let route = router.useRouter();
  let platform = route.pathname.startsWith("/auth/");
  let target = route.isReady ? (Object.prototype.hasOwnProperty.call(route.query,"returnTo") ? safeReturnTo(route.query.returnTo) : (platform ? storedTarget("/adminweb") : "/")) : null;
  React.useEffect(function (){
    if(target && [
      "/account/sign-in",
      "/account/register",
      "/account/forgot-password",
      "/account/reset-password",
      "/auth/sign-in",
      "/auth/new-account",
      "/auth/forgot-password"
    ].includes(route.pathname)){
      try{
        sessionStorage.setItem("statstrade-return-to",target);
        localStorage.removeItem("statstrade-onboarding-pending");
      }
      catch(e){
        null;
      }
    }
  },[route.pathname,target]);
  return target;
}

// statstrade-web.lib.auth-journey/ReturnAfterAuth [42] 
export function ReturnAfterAuth(props){
  let route = router.useRouter();
  let entry = React.useContext(auth.AuthEntryContext);
  let target = useReturnTo();
  let platform = route.pathname.startsWith("/auth/");
  let authenticated = platform ? (props && props.session && props.session.user && props.session.user.id) : (entry && entry.authenticated);
  React.useEffect(function (){
    if(!platform && !(route.pathname == "/account/reset-password")){
      let recovery = new URLSearchParams(window.location.hash.slice(1));
      if(recovery.get("type") == "recovery"){
        window.location.replace("/account/reset-password" + window.location.hash);
        return;
      }
    }
    if(target && authenticated && [
      "/account/sign-in",
      "/account/register",
      "/auth/sign-in",
      "/auth/new-account"
    ].includes(route.pathname)){
      let pending = false;
      pending = (!platform && pendingSignupFor(entry && entry.session && entry.session.user));
      route.replace(
        pending ? ("/account/onboarding?returnTo=" + encodeURIComponent(target)) : target
      );
    }
  },[authenticated,route.pathname,target]);
  return null;
}