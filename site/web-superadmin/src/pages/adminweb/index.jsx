'use client'

import * as router from 'next/router'

import React from 'react'

import * as sb from '@statstrade/edge/remote/util-supabase.jsx'

import * as workspace from '@statstrade/web-superadmin/adminweb/workspace.jsx'

// statstrade-superadmin.pages.adminweb.index/Page [13] 
function Page(){
  let [session,_,loaded] = sb.useListenSession();
  let route = router.useRouter();
  React.useEffect(function (){
    if(route.isReady && loaded && !session){
      route.replace("/auth/sign-in?returnTo=%2Fadminweb");
    }
  },[session,loaded,route.isReady]);
  if(!session){
    return null;
  }
  return (
    <workspace.SuperadminGate>
      <workspace.AdminwebShell section="index">
        <section className="st-platform-home">
          <p className="st-platform-eyebrow">CONTROL CENTRE</p>
          <h1>Platform administration</h1>
          <p className="st-platform-intro">
            Manage accounts, monitor activity and keep the platform running from one workspace.
          </p>
          <div className="st-platform-launch-grid">
            {workspace.ADMINWEB_SECTION_SPECS.map(function (entry){
              return (
                <a
                  className="st-platform-launch-card"
                  key={entry["section"]}
                  href={entry["href"]}>
                  <span>{entry["number"] || "WORKSPACE"}</span>
                  <span>
                    {entry["index-label"] || entry["label"]}
                    <span aria-hidden={true}>↗</span>
                  </span>
                </a>);
            })}
          </div>
        </section>
      </workspace.AdminwebShell>
    </workspace.SuperadminGate>);
}

export default Page