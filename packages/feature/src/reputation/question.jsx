import React from 'react'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as instagram from '@statstrade/feature/reputation/instagram-publish.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as home from '@statstrade/feature/home/newspaper.jsx'

import * as layout from '@statstrade/feature/reputation/topic-layout.jsx'

import * as threads from '@statstrade/feature/reputation/threads-publish.jsx'

import * as artwork from '@statstrade/feature/newsroom/cards.jsx'

// statstrade-web.feature.reputation.question/QuestionPage [8] 
export function QuestionPage(){
  let api = page_api.usePageApi("question");
  layout.useQuestionRefresh(api);
  let question = api.data.question;
  let prospects = api.data.prospects || [];
  let open = layout.useQuestionOpen(question,prospects);
  React.useEffect(function (){
    if(question){
      function forwardSource(){
        let hash = window.location.hash;
        if((hash == "#sources") || hash.startsWith("#source-")){
          window.location.replace("/topics/" + question.id + "/sources" + hash);
        }
      }
      forwardSource();
      window.addEventListener("hashchange",forwardSource);
      return function (){
        window.removeEventListener("hashchange",forwardSource);
      };
    }
  },[question && question.id]);
  React.useEffect(function (){
    if(question && (window.location.hash == "#resolution-rules")){
      let section = document.getElementById("resolution-rules");
      if(section){
        section.scrollIntoView({"block":"start"});
        section.focus({"preventScroll":true});
      }
    }
  },[question && question.id]);
  return (
    <section className="st-page st-user-page st-user-call-page">
      {(api.owner.status == "loading") ? (
        <loading.LoadingBar/>) : null}
      {api.error ? (
        <p role="alert" className="st-notice st-outcome-error">{api.error}</p>) : null}
      {question ? (
        <React.Fragment>
          <layout.TopicHeader question={question} open={open} view="overview"/>
          <instagram.InstagramPublicationEntry question={question}/>
          <threads.ThreadsPublicationEntry question={question}/>
          {open ? (
            <threads.ThreadsForecastEntry key={question.id} question={question}/>) : null}
          <div className="st-topic-overview-body">
            <div className="st-user-call-desk__context">
              <section
                className="st-panel st-user-market-panel"
                aria-label="Question summary">
                <div className="st-topic-summary">
                  <div className="st-topic-illustration"><artwork.EditorialImage image={question.image}/></div>
                  <p>{question.description}</p>
                </div>
                <dl className="st-question-facts">
                  <div>
                    <dt>Forecast closes</dt>
                    <dd>
                      {new Date(Number(question.locks_at)).toLocaleString(
                        "en-AU",
                        {"timeZone":"Australia/Melbourne","timeZoneName":"short"}
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Expected resolution</dt>
                    <dd>{civic.resolutionLabel(question.resolution_estimate)}</dd>
                  </div>
                  <div>
                    <dt>Outcomes</dt>
                    <dd>
                      {prospects.map(function (p){
                        return p.title;
                      }).join(" / ")}
                    </dd>
                  </div>
                </dl>
              </section>
              <civic.QuestionRelated/>
              <section
                className="st-panel st-user-market-panel"
                id="resolution-rules"
                tabIndex={-1}
                aria-label="Question resolution rules">
                <header className="st-user-call-section-heading">
                  <div>
                    <p className="st-section-label">Resolution</p>
                    <h2>How this resolves</h2>
                  </div>
                </header>
                <p className="st-question-rules">
                  {question.rules || "Resolution rules have not been supplied for this question."}
                </p>
                {home.safeSourceUrl(question.resolution_url) ? (
                  <a
                    className="st-secondary-button st-source-link"
                    href={home.safeSourceUrl(question.resolution_url)}
                    target="_blank"
                    rel="noopener noreferrer">
                    {question.resolution_source || "Official resolution source"}
                     ↗
                  </a>) : null}
              </section>
            </div>
          </div>
        </React.Fragment>) : ((api.owner.status == "ready") ? (
        <section className="st-panel st-user-empty">
          <h1>Question unavailable</h1>
          <p>
            This question is unavailable or has not been enrolled for reputation scoring.
          </p>
          <a href="/topics" className="st-primary-button">Explore open questions</a>
        </section>) : null)}
    </section>);
}