import React from 'react'

import * as preview from '@statstrade/feature/visual/preview-controls.jsx'

import * as auth_overlay from '@statstrade/feature/auth/overlay.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as frame from '@statstrade/component/layout/common/frame-base.jsx'

import * as visual from '@statstrade/feature/visual/shell.jsx'

import * as auth_runtime from '@statstrade/web-main/lib/auth-runtime.jsx'

import * as layout_base from '@statstrade/component/layout/layout-base.jsx'

// statstrade-web.page._app/AppLayout [34] 
export function AppLayout({Component,pageProps}){
  React.useEffect(function (){
    
  },[]);
  let share = pageProps.share || {};
  return (
    <React.Fragment>
      <loading.RouteLoading/>
      <frame.NextHead>
        <link
          key="statstrade-visual-language"
          rel="stylesheet"
          href={visual.StylesheetHref}/>
        <link
          key="favicon-svg"
          rel="icon"
          type="image/svg+xml"
          href="/favicon.svg?v=st-white-20261129"/>
        <link
          key="favicon-ico"
          rel="icon"
          sizes="any"
          href="/favicon.ico?v=st-white-20261129"/>
        <link
          key="apple-touch-icon"
          rel="apple-touch-icon"
          href="/apple-touch-icon.png?v=st-white-20261129"/>
        <meta
          property="og:image"
          content={share.image || "https://statstrade.com.au/api/og"}/>
        <meta
          property="og:image:alt"
          content={share.title || "Statstrade — Australian public affairs"}/>
        <meta
          property="og:url"
          content={share.url || "https://statstrade.com.au/"}/>
        <meta property="og:image:width" content="1200"/>
        <meta property="og:image:height" content="630"/>
        <meta property="og:image:type" content="image/png"/>
        <meta name="twitter:card" content="summary_large_image"/>
        <meta
          name="twitter:image"
          content={share.image || "https://statstrade.com.au/api/og"}/>
        <meta
          property="og:type"
          content={share.image ? "article" : "website"}/>
        <meta property="og:title" content={share.title || "Statstrade"}/>
        <meta
          property="og:description"
          content={share.description || "Australian political, economic and business reporting, sources and forecasts."}/>
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; script-src * 'unsafe-inline' 'unsafe-eval' data: blob:; connect-src * 'unsafe-inline' data: blob:; img-src * data: blob: 'unsafe-inline'; frame-src * data: blob: ; style-src * data: blob: 'unsafe-inline';"/>
      </frame.NextHead>
      <layout_base.LayoutBase sharedWorkerEnabled={false}>
        {(true == (Component.reputationPreview || Component.designPreview)) ? (
          <visual.Shell routeKey={Component.pageModelKey}>{React.createElement(Component,pageProps)}</visual.Shell>) : (
          <auth_runtime.AuthRuntimeProvider>
            <journey.ReturnAfterAuth/>
            <preview.PreviewControls/>
            <auth_overlay.Presentation pageComponent={Component} pageProps={pageProps}/>
          </auth_runtime.AuthRuntimeProvider>)}
      </layout_base.LayoutBase>
    </React.Fragment>);
}

export default AppLayout