import * as router from 'next/router'

import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as article from '@statstrade/feature/newsroom/article.jsx'

// statstrade-web.feature.newsroom.draft-preview/DraftPreview [3] 
export function DraftPreview(){
  let route = router.useRouter();
  let entry = React.useContext(auth.AuthEntryContext);
  let [snapshot,setSnapshot] = React.useState(null);
  let [error,setError] = React.useState(null);
  React.useEffect(function (){
    if(route.isReady && entry.session){
      let controller = new AbortController();
      fetch("/api/newsroom/draft",{
        "method":"POST",
        "signal":controller.signal,
        "headers":{
                "Authorization":"Bearer " + entry.session.access_token,
                "Content-Type":"application/json"
              },
        "body":JSON.stringify({"id":route.query.import_id})
      }).then(async function (res){
        let data = await res.json();
        if(!res.ok){
          throw new Error(data.error);
        }
        setSnapshot(data);
      }).catch(function (e){
        if(!controller.signal.aborted){
          setError(e.message);
        }
      });
      return function (){
        controller.abort();
      };
    }
  },[
    route.isReady,
    route.query.import_id,
    entry && entry.session && entry.session.access_token
  ]);
  return (
    <section className="st-page">
      <p className="st-notice">
        PRIVATE EDITORIAL PREVIEW · Not public · Forecasts are unactivated drafts
      </p>
      <a href="/admin/editorial">← Editorial desk</a>
      {error ? (
        <p role="alert">{error}</p>) : null}
      {snapshot ? (
        <div>
          <header className="st-civic-heading">
            <p className="st-kicker">Topic briefing draft</p>
            <h1>{snapshot.bundle.topic.headline}</h1>
            <p>{snapshot.bundle.topic.summary}</p>
          </header>
          <div className="st-story-layout">
            <div className="st-story-reading">
              {(snapshot.bundle.revisions.length > 0) ? (
                <article.Article
                  article={Object.assign({},snapshot.bundle.revisions[0].bundle.article,{
                      "sources":snapshot.bundle.revisions[0].bundle.sources,
                      "organization":"Private draft"
                    })}/>) : (
                <p>
                  No reviewed reporting is available yet. Complete the Newsroom review before publishing.
                </p>)}
            </div>
            <aside className="st-forecast-rail">
              <h2>Forecast drafts</h2>
              {snapshot.bundle.revisions.map(function (revision){
                return (
                  <article className="st-civic-forecast" key={revision.question_id}>
                    <p className="st-kicker">Draft · Not accepting points</p>
                    <h3>{revision.bundle.prediction.question}</h3>
                    <p>{revision.bundle.prediction.criteria}</p>
                    <p>{"Closes " + revision.bundle.prediction.close_at}</p>
                  </article>);
              })}
            </aside>
          </div>
          <section className="st-civic-section">
            <h2>Readiness blockers</h2>
            {snapshot.bundle.blocked.map(function (b){
              return (
                <p key={b.question_id}>{b.reason}</p>);
            })}
          </section>
        </div>) : (error ? null : (
        <loading.LoadingBar/>))}
    </section>);
}