import React from 'react'

import * as research from '@statstrade/feature/civic/storyline-research.jsx'

import * as edition from '@statstrade/feature/civic/storyline-edition.jsx'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as hub from '@statstrade/feature/civic/knowledge-api.jsx'

import * as timeline from '@statstrade/feature/civic/storyline-timeline.jsx'

// statstrade-web.feature.civic.source-library/SourceForm [3] 
export function SourceForm({busy,onSave,onCancel,staff}){
  let [title,setTitle] = React.useState("");
  let [url,setUrl] = React.useState("");
  let [note,setNote] = React.useState("");
  let [error,setError] = React.useState(null);
  return (
    <form
      className="st-source-form"
      onSubmit={function (e){
          e.preventDefault();
          setError(null);
          onSave({"title":title,"url":url,"note":note}).catch(function (e){
            setError(e.message);
          });
        }}>
      <label>
        Source title
        <input
          required={true}
          maxLength={300}
          value={title}
          onChange={function (e){
              setTitle(e.target.value);
            }}/>
      </label>
      <label>
        Source URL
        <input
          type="url"
          required={true}
          maxLength={2000}
          placeholder="Article, document or Instagram post"
          value={url}
          onChange={function (e){
              setUrl(e.target.value);
            }}/>
      </label>
      <label>
        Why it is relevant
        <textarea
          maxLength={2000}
          value={note}
          onChange={function (e){
              setNote(e.target.value);
            }}/>
      </label>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-cluster">
        <button className="st-primary-button" disabled={busy}>{staff ? "Add source" : "Submit for review"}</button>
        <button
          type="button"
          className="st-secondary-button"
          onClick={onCancel}
          disabled={busy}>Cancel
        </button>
      </div>
    </form>);
}

// statstrade-web.feature.civic.source-library/SourceCard [11] 
export function SourceCard({source,api}){
  let [message,setMessage] = React.useState(null);
  let href = (source.topic_id ? "/topics/" : "/research/") + (source.topic_id || source.issue_id) + (source.topic_id ? "/sources" : "") + "#source-" + source.id;
  return (
    <article className="st-source-card" id={"source-" + source.id}>
      <div className="st-source-card__body">
        <div className="st-source-meta">
          <span>
            {(source.kind == "instagram") ? "Instagram" : ((source.kind == "document") ? "Document" : source.publisher)}
          </span>
          <span>
            {(source.origin == "community") ? "Community source" : "Staff selected"}
          </span>
        </div>
        <h4>
          <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>
        </h4>
        {source.note ? (
          <p>{source.note}</p>) : null}
        <div className="st-source-actions">
          <div className="st-source-votes" aria-label="Source votes">
            <button
              type="button"
              className={"st-source-vote " + ((source.my_vote == 1) ? "is-selected" : "")}
              disabled={api.busy || !api.actor}
              aria-pressed={source.my_vote == 1}
              aria-label={"Upvote source: " + source.title}
              onClick={function (){
                  api.command({
                    "op":"vote",
                    "source_id":source.id,
                    "direction":(source.my_vote == 1) ? 0 : 1
                  }).catch(function (){
                    null;
                  });
                }}>{"↑ " + (source.upvotes || 0)}
            </button>
            <span className="st-source-score" aria-label="Source score">{source.votes || 0}</span>
            <button
              type="button"
              className={"st-source-vote " + ((source.my_vote == -1) ? "is-selected" : "")}
              disabled={api.busy || !api.actor}
              aria-pressed={source.my_vote == -1}
              aria-label={"Downvote source: " + source.title}
              onClick={function (){
                  api.command({
                    "op":"vote",
                    "source_id":source.id,
                    "direction":(source.my_vote == -1) ? 0 : -1
                  }).catch(function (){
                    null;
                  });
                }}>{"↓ " + (source.downvotes || 0)}
            </button>
          </div>
          <button
            type="button"
            className="st-source-permalink"
            aria-label={"Copy source link: " + source.title}
            onClick={function (){
                navigator.clipboard.writeText(window.location.origin + href).then(function (){
                  setMessage("Link copied");
                }).catch(function (){
                  setMessage(href);
                });
              }}>Copy link
          </button>
          {source.handle ? (
            <span>{"@" + source.handle}</span>) : null}
        </div>
        {message ? (
          <small role="status">{message}</small>) : null}
      </div>
    </article>);
}

// statstrade-web.feature.civic.source-library/LibraryBody [29] 
export function LibraryBody({topicId,issueId,fallback}){
  let target = topicId ? {"topic_id":topicId} : {"issue_id":issueId};
  let api = hub.useKnowledge(target);
  let [form,setForm] = React.useState(false);
  let [notice,setNotice] = React.useState(null);
  React.useEffect(function (){
    function locate(){
      let id = window.location.hash.slice(1);
      if((id == "sources") || id.startsWith("source-")){
        let node = document.getElementById(id);
        if(node){
          node.scrollIntoView({"block":"start"});
        }
      }
    }
    locate();
    window.addEventListener("hashchange",locate);
    return function (){
      window.removeEventListener("hashchange",locate);
    };
  },[api.data]);
  let data = api.data;
  let metadata = data && (data.topic || data.context);
  let places = (metadata && metadata.places) || [];
  if((data && !data.available) || (!data && !api.error)){
    return fallback || null;
  }
  return (
    <section
      className="st-source-library"
      id="sources"
      aria-label="Source library">
      <header className="st-source-library__heading">
        <h3>Source library</h3>
        {api.actor ? (
          <button
            type="button"
            className="st-secondary-button"
            onClick={function (){
                setForm(!form);
              }}>Submit a source
          </button>) : (
          <a
            href={journey.signInHref(
                (topicId ? "/topics/" : "/research/") + (topicId || issueId) + (topicId ? "/sources" : "") + "#sources"
              )}>Sign in to submit or vote
          </a>)}
      </header>
      {(metadata && metadata.summary) ? (
        <p className="st-topic-context-summary">{metadata.summary}</p>) : null}
      <div className="st-context-tags">
        {(metadata && metadata.national_relevance) ? (
          <span>National relevance</span>) : null}
        {places.map(function (place){
          return (
            <span key={place}>{place}</span>);
        })}
      </div>
      {api.error ? (
        <p role="alert">{api.error}</p>) : null}
      {notice ? (
        <p role="status">{notice}</p>) : null}
      {form ? (
        <SourceForm
          busy={api.busy}
          onCancel={function (){
              setForm(false);
            }}
          onSave={function (values){
              return api.command(Object.assign({"op":"submit"},target,values)).then(function (){
                setForm(false);
                setNotice("Source submitted for review.");
              });
            }}/>) : null}
      {(data && (data.sources.length == 0)) ? (
        <p className="st-muted-copy">No sources have been published yet.</p>) : null}
      {((data && data.sources) || []).slice().sort(function (a,b){
        return Number(b.votes || 0) - Number(a.votes || 0);
      }).map(function (source){
        return (
          <SourceCard key={source.id} source={source} api={api}/>);
      })}
      {(((data && data.mine) || []).length > 0) ? (
        <details className="st-source-submissions">
          <summary>Your submissions</summary>
          {data.mine.map(function (source){
            return (
              <article key={source.id}>
                <strong>{source.title}</strong>
                <span className="st-badge">{source.status}</span>
                {source.review_note ? (
                  <p>{source.review_note}</p>) : null}
              </article>);
          })}
        </details>) : null}
    </section>);
}

// statstrade-web.feature.civic.source-library/SourceLibrary [53] 
export function SourceLibrary({topicId,issueId,fallback}){
  let entry = React.useContext(auth.AuthEntryContext);
  let actor = (entry && entry.session && entry.session.user && entry.session.user.id) || "guest";
  return (
    <LibraryBody
      key={actor + ":" + (topicId || issueId)}
      topicId={topicId}
      issueId={issueId}
      fallback={fallback}/>);
}

// statstrade-web.feature.civic.source-library/IssueContext [57] 
export function IssueContext({issueId,section}){
  let api = hub.useKnowledge({"issue_id":issueId});
  let data = api.data;
  if(section == "read"){
    return (
      <edition.Published
        key={issueId}
        issueId={issueId}
        fallback={(data && data.context && data.context.longform) ? (
            <research.ResearchArticle text={data.context.longform}/>) : (
            <p>No research article has been published yet.</p>)}/>);
  }
  if(section == "timeline"){
    return (
      <edition.Published
        key={issueId}
        issueId={issueId}
        section="timeline"
        fallback={(
            <timeline.StorylineTimeline key={issueId} entries={(data && data.updates) || []}/>)}/>);
  }
  return (data && data.available) ? (
    <section className="st-issue-context" aria-label="Storyline context">
      <div className="st-context-tags">
        {(data.context && data.context.national_relevance) ? (
          <span>National relevance</span>) : null}
        {(data.context && (data.context.state == "resolved")) ? (
          <span>Storyline resolved</span>) : null}
        {((data.context && data.context.places) || []).map(function (place){
          return (
            <span key={place}>{place}</span>);
        })}
      </div>
      {data.parent ? (
        <p>
          <span>Part of </span>
          <a
            href={"/research/" + (data.parent.shortcode || data.parent.id)}>{data.parent.title}
          </a>
        </p>) : null}
      {((data.related || []).length > 0) ? (
        <nav aria-label="Related storylines">
          {data.related.map(function (issue){
            return (
              <a
                key={issue.id}
                href={"/research/" + (issue.shortcode || issue.id)}>{issue.title}
              </a>);
          })}
        </nav>) : null}
    </section>) : null;
}

// statstrade-web.feature.civic.source-library/SearchResults [69] 
export function SearchResults({query,subject,region}){
  let api = hub.useKnowledge({
    "op":"search",
    "q":query,
    "subject":subject || "",
    "region":region || ""
  });
  return (
    <section className="st-page st-civic-page st-knowledge-results">
      <header className="st-civic-heading">
        <p className="st-section-label">Storylines and topics</p>
        <h1>{"Search: " + query}</h1>
      </header>
      {api.error ? (
        <p role="alert">{api.error}</p>) : null}
      {!api.data ? (
        <p role="status">Searching…</p>) : null}
      {((api.data && api.data.items) || []).map(function (item){
        return (
          <article key={item.href} className="st-source-card">
            <span className="st-badge">{(item.kind == "Issue") ? "Storyline" : item.kind}</span>
            <h2><a href={item.href}>{item.title}</a></h2>
            <p>{item.detail}</p>
          </article>);
      })}
      {(api.data && (api.data.items.length == 0)) ? (
        <p>No matching published topics or storylines.</p>) : null}
      {(api.data && (api.data.items.length == 8)) ? (
        <p className="st-muted-copy">
          Showing the first eight matches. Refine your search to narrow the results.
        </p>) : null}
    </section>);
}