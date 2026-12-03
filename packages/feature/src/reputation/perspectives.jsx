import Link from 'next/link'

import React from 'react'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as discussion from '@statstrade/feature/civic/discussion.jsx'

import * as layout from '@statstrade/feature/reputation/topic-layout.jsx'

import * as publication from '@statstrade/feature/newsroom/article.jsx'

// statstrade-web.feature.reputation.perspectives/Perspectives [13] 
export function Perspectives({articles,issues,debate,curated}){
  let ordered = articles.slice().sort(function (a,b){
    return ((Date.parse(new Date(b.published_at)) || 0) - (Date.parse(new Date(a.published_at)) || 0)) || a.id.localeCompare(b.id);
  });
  let lead = ordered[0];
  return (
    <section
      className="st-civic-section"
      aria-label="Public perspectives">
      <header className="st-civic-heading">
        <h2>Perspectives</h2>
        <p>
          Compare arguments about this topic, assess their evidence and reply to specific points.
        </p>
      </header>
      {(curated || []).map(function (voice,index){
        return (
          <article className="st-civic-reasoning" key={voice.id + "-" + index}>
            <h3>{voice.attribution}</h3>
            <p>{voice.argument}</p>
            <a href={voice.url} target="_blank" rel="noopener noreferrer">Original source ↗</a>
          </article>);
      })}
      {debate}
      {lead ? (
        <section className="st-panel" aria-label="Featured perspective">
          <publication.Article article={lead}/>
          <Link href={"/newsroom/" + lead.id} prefetch={false}>Open this perspective →</Link>
        </section>) : (((curated || []).length > 0) ? null : (
        <p className="st-muted-copy">
          No public perspectives have been published for this topic yet.
        </p>))}
      {(ordered.length > 1) ? (
        <section className="st-civic-section" aria-label="More perspectives">
          <h3>More perspectives</h3>
          {ordered.slice(1).map(function (article){
            return (
              <article key={article.id} className="st-civic-reasoning">
                <h4>
                  <Link href={"/newsroom/" + article.id} prefetch={false}>{article.headline}</Link>
                </h4>
                <p className="st-civic-meta">{article.organization}</p>
                <p>{article.standfirst}</p>
              </article>);
          })}
        </section>) : null}
      {issues.length ? (
        <section className="st-civic-section" aria-label="Related storylines">
          <h3>Related Storylines</h3>
          <ul>
            {issues.map(function (issue){
              return (
                <li key={issue.id}>
                  <Link
                    href={"/research/" + (issue.shortcode || issue.id)}
                    prefetch={false}>{issue.title}
                  </Link>
                </li>);
            })}
          </ul>
        </section>) : null}
    </section>);
}

// statstrade-web.feature.reputation.perspectives/PerspectivesPage [40] 
export function PerspectivesPage(){
  let api = page_api.usePageApi("question");
  let context = page_api.usePageApi("question-context");
  let question = api.data.question;
  let open = layout.useQuestionOpen(question,api.data.prospects || []);
  return (
    <section
      className="st-page st-user-page st-user-call-page st-topic-perspectives-page">
      <civic.Status api={api}/>
      {question ? (
        <React.Fragment>
          <layout.TopicHeader question={question} open={open} view="perspectives"/>
          <civic.Status api={context}/>
          {(context.owner.status == "ready") ? (
            <Perspectives
              articles={context.data.articles || []}
              issues={context.data.issues || []}
              curated={context.data.curated_perspectives}
              debate={(
                  <discussion.Discussion topicId={question.id} perspectives={true}/>)}/>) : null}
        </React.Fragment>) : ((api.owner.status == "ready") ? (
        <p role="status">Topic unavailable</p>) : null)}
    </section>);
}