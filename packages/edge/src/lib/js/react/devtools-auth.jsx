import React from 'react'

// js.react.devtools-auth/signInWithAccount [7] 
export async function signInWithAccount(signIn,account){
  if(!account.password){
    throw new Error("This account has no password configured.");
  }
  let response = await signIn(account);
  if(response.error){
    throw response.error;
  }
  return response;
}

// js.react.devtools-auth/AuthPanel [16] 
export function AuthPanel(props){
  return React.createElement("aside",{"className":"devtools","aria-label":"Auth devtools"},React.createElement("details",{},React.createElement("summary",{},"Devtools · Auth"),React.createElement(
    "p",
    {},
    props.session ? ("Signed in as " + props.session.user.email) : "Signed out"
  ),props.accounts.map(function (account){
    return React.createElement("button",{
      "key":account.id,
      "type":"button",
      "disabled":props.busy,
      "onClick":function (){
            props.signIn(account);
          }
    },"Sign in as " + account.handle);
  }),props.session ? React.createElement(
    "button",
    {"type":"button","disabled":props.busy,"onClick":props.signOut},
    "Sign out"
  ) : null,React.createElement("p",{"role":"status"},props.error)));
}

export default {
  ["signInWithAccount"]:signInWithAccount,
  ["AuthPanel"]:AuthPanel
}