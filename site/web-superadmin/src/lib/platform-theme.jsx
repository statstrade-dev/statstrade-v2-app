import Link from 'next/link'

import Image from 'next/image'

import * as router from 'next/router'

import Head from 'next/head'

import React from 'react'

import * as ui from '@statstrade/component/ui-common.jsx'

// statstrade-superadmin.lib.platform-theme/Brand [9] 
export function Brand(){
  return (
    <Link
      className="st-platform-brand"
      href="/adminweb"
      aria-label="Statstrade Platform home">
      <Image
        src="/statstrade-mark.svg"
        width={34}
        height={36}
        alt=""
        unoptimized={true}/>
      <span><strong>statstrade</strong><small>AUSTRALIA</small></span>
    </Link>);
}

// statstrade-superadmin.lib.platform-theme/PlatformFrame [14] 
export function PlatformFrame({children,session}){
  let route = router.useRouter();
  let auth_page = route.pathname.startsWith("/auth/");
  let theme = React.useContext(ui.ThemeGlobalContext);
  let dark = theme.current == "dark";
  return (
    <div className="st-platform" data-theme={dark ? "dark" : "light"}>
      <Head>
        <title>Statstrade Platform</title>
        <meta name="theme-color" content="#174f4d"/>
      </Head>
      {auth_page ? (
        <main className="st-platform-auth">
          <aside className="st-platform-auth-story">
            <Brand/>
            <div>
              <p className="st-platform-eyebrow">PLATFORM</p>
              <h1>Platform operations, in one place.</h1>
              <p>
                Manage accounts, review activity and keep Statstrade running.
              </p>
            </div>
            <p className="st-platform-auth-note">Your account connects you to the workspaces you belong to.</p>
          </aside>
          <section
            className="st-platform-auth-form"
            aria-label="Platform account">
            <div className="st-platform-auth-inner">
              <p className="st-platform-eyebrow">YOUR PLATFORM</p>
              {children}
              <p className="st-platform-auth-note">Your platform permissions are verified after sign-in.</p>
              <footer className="st-platform-auth-footer">
                <a href="https://statstrade.com.au/about/terms">Terms</a>
                <a href="https://statstrade.com.au/about/privacy">Privacy</a>
              </footer>
            </div>
          </section>
        </main>) : (
        <div className="st-platform-workspace">
          <header className="st-platform-topbar">
            <Brand/>
            <span className="st-platform-product">Platform</span>
            <nav aria-label="Account and appearance">
              <a href="https://newsroom.statstrade.com.au">Newsroom ↗</a>
              <button
                type="button"
                className="st-platform-theme-switch"
                aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                onClick={function (){
                    theme.setCurrent(dark ? "light" : "dark");
                  }}>{dark ? "Light" : "Dark"}
              </button>
              <a href={session ? "/settings/profile" : "/auth/sign-in"}>{session ? "Account" : "Sign in"}</a>
            </nav>
          </header>
          {children}
        </div>)}
    </div>);
}