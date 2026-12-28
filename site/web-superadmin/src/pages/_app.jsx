'use client'

import Head from 'next/head'

import React from 'react'

import * as preview from '@statstrade/feature/visual/preview-controls.jsx'

import * as sb from '@statstrade/edge/remote/util-supabase.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as theme from '@statstrade/web-superadmin/lib/platform-theme.jsx'

import * as substrate from '@statstrade/web-superadmin/lib/substrate-worker.jsx'

import * as layout_base from '@statstrade/component/layout/layout-base.jsx'

// statstrade-superadmin.pages._app/StylesheetHref [44] 
var StylesheetHref = "/platform.css?v=bfa1ca31f4b5";

// statstrade-superadmin.pages._app/AppLayout [46] 
function AppLayout({Component,pageProps}){
  let [session] = sb.useListenSession();
  let current_session = session || {};
  let user = current_session["user"] || {};
  let actor_id = user["id"];
  let token = current_session["access_token"];
  let tab_scope_ref = React.useRef(null);
  if(!tab_scope_ref["current"]){
    tab_scope_ref["current"] = ("tab-" + Math.random().toString(36).substr(2,14));
  }
  let tab_scope = tab_scope_ref["current"];
  let config = React.useMemo(function (){
    return substrate.createConfig(token,actor_id);
  },[token,actor_id]);
  return (
    <React.Fragment>
      <Head><link rel="stylesheet" href={StylesheetHref}/></Head>
      <layout_base.LayoutBase showDevtool={true}>
        <journey.ReturnAfterAuth session={session}/>
        <theme.PlatformFrame session={session}>
          <preview.PreviewControls session={session}/>
          <substrate.SubstrateProvider
            options={{
                "client_id":"statstrade-superadmin-" + tab_scope,
                "worker_url":"/workers/web.sharedworker.js",
                "config":config
              }}>{React.createElement(Component,pageProps)}
          </substrate.SubstrateProvider>
        </theme.PlatformFrame>
      </layout_base.LayoutBase>
    </React.Fragment>);
}

export default AppLayout