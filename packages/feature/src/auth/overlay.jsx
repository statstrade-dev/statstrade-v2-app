import React from 'react'

import * as T from 'tamagui'

import * as router from 'next/router'

import {RouterContext} from 'next/dist/shared/lib/router-context.shared-runtime'

import * as today from '@statstrade/feature/civic/today.jsx'

import * as models from '@statstrade/web-main/lib/page-models.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as visual from '@statstrade/feature/visual/shell.jsx'

// statstrade-web.feature.auth.overlay/Home [9] 
export function Home(){
  return (
    <today.Today/>);
}

// statstrade-web.feature.auth.overlay/AuthDialog [10] 
export function AuthDialog({children,close,title,opener,navigate,onboarding}){
  let panel = React.useRef(null);
  let [dark,setDark] = React.useState(false);
  React.useEffect(function (){
    setDark(localStorage.getItem("statstrade-home-theme") == "dark");
    let previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function focusables(){
      return Array.from(panel.current.querySelectorAll(
        "button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])"
      )).filter(function (node){
        return !(node.offsetParent == null);
      });
    }
    let frame = requestAnimationFrame(function (){
      if(panel.current && !panel.current.contains(document.activeElement)){
        let input = panel.current.querySelector("input:not([disabled]):not([type=hidden])");
        (input || panel.current).focus();
      }
    });
    let keydown = function (event){
      if(event.key == "Escape"){
        event.preventDefault();
        event.stopPropagation();
        close();
      }
      if(event.key == "Tab"){
        let nodes = focusables();
        let first = nodes[0];
        let last = nodes[nodes.length - 1];
        if(!first){
          event.preventDefault();
          panel.current.focus();
        }
        if(first && (!panel.current.contains(document.activeElement) || (event.shiftKey && (document.activeElement == first)) || (!event.shiftKey && (document.activeElement == last)))){
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    document.addEventListener("keydown",keydown,true);
    return function (){
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown",keydown,true);
      document.body.style.overflow = previous;
      requestAnimationFrame(function (){
        if(opener.current && opener.current.isConnected){
          opener.current.focus();
        }
      });
    };
  },[]);
  return (
    <div
      className="st-vl st-auth-overlay"
      data-mode="auth"
      data-theme={dark ? "dark" : "light"}
      onClick={function (event){
          let link = event.target.closest("a[href]");
          if(link && !event.defaultPrevented && (event.button == 0) && !(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)){
            let url = new URL(link.href,window.location.origin);
            if((url.origin == window.location.origin) && [
              "/account/sign-in",
              "/account/register",
              "/account/forgot-password",
              "/account/onboarding"
            ].includes(url.pathname)){
              event.preventDefault();
              navigate(url.pathname + url.search + url.hash);
            }
          }
          if(event.target == event.currentTarget){
            close();
          }
        }}>
      <section
        ref={panel}
        className={onboarding ? "st-auth-dialog st-onboarding-dialog" : "st-auth-dialog"}
        role="dialog"
        aria-modal={true}
        aria-labelledby="st-auth-dialog-title"
        tabIndex={-1}>
        <header className="st-auth-dialog__header">
          <h2 id="st-auth-dialog-title" className="st-sr-only">{title}</h2>
          <button
            type="button"
            className="st-secondary-button"
            aria-label={onboarding ? "Close onboarding" : "Close authentication"}
            onClick={close}>Close ×
          </button>
        </header>
        <T.Theme name={dark ? "dark" : "light"}>{children}</T.Theme>
      </section>
    </div>);
}

// statstrade-web.feature.auth.overlay/Presentation [49] 
export function Presentation({pageComponent,pageProps}){
  let Component = pageComponent;
  let route = router.useRouter();
  let screen = Component.pageModelKey || route.pathname;
  let isAuth = [
    "/account/sign-in",
    "/account/register",
    "/account/forgot-password",
    "/account/onboarding"
  ].includes(screen);
  let background = React.useRef(null);
  let opener = React.useRef(null);
  let wasAuth = React.useRef(false);
  if(isAuth && !wasAuth.current && !((typeof document) == "undefined")){
    opener.current = document.activeElement;
  }
  wasAuth.current = isAuth;
  if(!isAuth){
    background.current = {
      "Component":Component,
      "props":pageProps,
      "key":screen,
      "route":Object.assign({},route,{"query":Object.assign({},route.query)})
    };
  }
  let saved = background.current || {
    "Component":Home,
    "props":{},
    "key":"/",
    "route":Object.assign({},route,{"pathname":"/","route":"/","asPath":"/","query":{}})
  };
  let Back = saved.Component;
  function close(){
    let target = background.current ? background.current.route.asPath : journey.safeReturnTo(route.query.returnTo);
    route.replace(target,null,{"scroll":false});
  }
  return (
    <React.Fragment>
      <div
        inert={isAuth}
        aria-hidden={isAuth ? true : null}
        className="st-auth-background"
        onClick={function (event){
            let link = event.target.closest("a[href]");
            if(link && !event.defaultPrevented && (event.button == 0) && !(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)){
              let url = new URL(link.href,window.location.origin);
              if((url.origin == window.location.origin) && (url.pathname == "/account/onboarding")){
                event.preventDefault();
                route.push(url.pathname + url.search + url.hash,null,{"scroll":false});
              }
            }
          }}>
        {React.createElement(RouterContext.Provider,{"value":isAuth ? saved.route : route},React.createElement(visual.Shell,{"routeKey":saved.key},React.createElement(
          models.PageModels,
          {"routeKey":saved.key},
          React.createElement(Back,saved.props)
        )))}
      </div>
      {isAuth ? (
        <AuthDialog
          close={close}
          opener={opener}
          onboarding={screen == "/account/onboarding"}
          navigate={function (href){
              route.push(href,null,{"scroll":false});
            }}
          title={(screen == "/account/onboarding") ? "statstrade.com.au onboarding" : ((screen == "/account/register") ? "Create your statstrade.com.au account" : ((screen == "/account/forgot-password") ? "Reset your password" : "Sign in to statstrade.com.au"))}>
          <models.PageModels routeKey={screen}>{React.createElement(Component,pageProps)}</models.PageModels>
        </AuthDialog>) : null}
    </React.Fragment>);
}