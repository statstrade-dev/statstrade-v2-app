import * as router from 'next/router'

import Link from 'next/link'

import React from 'react'

import * as topic_card from '@statstrade/feature/civic/topic-card.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as coverage from '@statstrade/feature/civic/coverage-filters.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as discussion from '@statstrade/feature/civic/discussion.jsx'

import * as source_library from '@statstrade/feature/civic/source-library.jsx'

import * as artwork from '@statstrade/feature/newsroom/cards.jsx'

// statstrade-web.feature.civic.pages/Regions [5] 
export var Regions = [
  {"id":"national","title":"National"},
  {"id":"NSW","title":"New South Wales"},
  {"id":"VIC","title":"Victoria"},
  {"id":"QLD","title":"Queensland"},
  {"id":"WA","title":"Western Australia"},
  {"id":"SA","title":"South Australia"},
  {"id":"TAS","title":"Tasmania"},
  {"id":"ACT","title":"ACT"},
  {"id":"NT","title":"Northern Territory"},
  {"id":"Monash","title":"Monash Council, VIC"},
  {"id":"Waverley","title":"Waverley Council, NSW"}
];

// statstrade-web.feature.civic.pages/dateLabel [6] 
export function dateLabel(value){
  if((null == value) || (value == "")){
    return "Not yet set";
  }
  let date = new Date(((typeof value) == "number") ? value : value);
  if(Number.isNaN(date.getTime())){
    return "Not yet set";
  }
  return date.toLocaleDateString("en-AU",{
    "day":"numeric",
    "month":"short",
    "year":"numeric",
    "timeZone":"Australia/Melbourne"
  });
}

// statstrade-web.feature.civic.pages/Sources [11] 
export function Sources({rows}){
  return (
    <ul className="st-civic-sources">
      {(rows || []).map(function (source,index){
        return (
          <li key={index}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title || source.url} ↗</a>
            {source.summary ? (
              <p>{source.summary}</p>) : null}
          </li>);
      })}
    </ul>);
}

// statstrade-web.feature.civic.pages/resolutionLabel [14] 
export function resolutionLabel(value){
  return topic_card.resolutionLabel(value);
}

// statstrade-web.feature.civic.pages/ForecastCard [16] 
export function ForecastCard({row}){
  return (
    <topic_card.TopicCard row={row} issue={false}/>);
}

// statstrade-web.feature.civic.pages/IssueCard [18] 
export function IssueCard({row,featured}){
  return (
    <topic_card.TopicCard row={row} issue={true} featured={featured}/>);
}

// statstrade-web.feature.civic.pages/Pagination [20] 
export function Pagination({api}){
  let offset = Number((api.data.pagination && api.data.pagination.offset) || 0);
  let limit = Number((api.data.pagination && api.data.pagination.limit) || 20);
  let more = [
    "issues",
    "contributions",
    "pending",
    "published",
    "reports",
    "audit",
    "followed",
    "predictions",
    "forecasts"
  ].some(function (key){
    return (api.data[key] || []).length >= limit;
  });
  if((offset == 0) && !more){
    return null;
  }
  return (
    <div className="st-civic-pagination">
      <button
        className="st-secondary-button"
        disabled={api.busy || (offset <= 0)}
        onClick={function (){
            api.setInput({"offset":Math.max(0,offset - limit)});
          }}>Previous
      </button>
      <span>{"Page " + (1 + (offset / limit))}</span>
      <button
        className="st-secondary-button"
        disabled={api.busy || !more}
        onClick={function (){
            api.setInput({"offset":offset + limit});
          }}>Next
      </button>
    </div>);
}

// statstrade-web.feature.civic.pages/Status [29] 
export function Status({api}){
  return (
    <React.Fragment>
      {(api.owner.status == "loading") ? (
        <loading.LoadingBar/>) : null}
      {api.error ? (
        <div role="alert" className="st-notice">
          {api.error}
          <button className="st-secondary-button" onClick={api.refresh}>Retry</button>
        </div>) : null}
    </React.Fragment>);
}

// statstrade-web.feature.civic.pages/BrowsePagination [33] 
export function BrowsePagination({api,filters,setFilters}){
  let more = (api.data.questions || api.data.issues || []).length >= 20;
  if((filters.offset == 0) && !more){
    return null;
  }
  return (
    <div className="st-civic-pagination">
      <button
        className="st-secondary-button"
        disabled={api.busy || (filters.offset <= 0)}
        onClick={function (){
            let next = Object.assign({},filters,{"offset":Math.max(0,filters.offset - 20)});
            setFilters(next);
            api.setInput(next);
          }}>Previous
      </button>
      <span>{"Page " + (1 + (filters.offset / 20))}</span>
      <button
        className="st-secondary-button"
        disabled={api.busy || !more}
        onClick={function (){
            let next = Object.assign({},filters,{"offset":filters.offset + 20});
            setFilters(next);
            api.setInput(next);
          }}>Next
      </button>
    </div>);
}

// statstrade-web.feature.civic.pages/Browse [40] 
export function Browse({mode}){
  let api = page_api.usePageApi(mode);
  let route = router.useRouter();
  let [filters,setFilters] = React.useState({
    "q":"",
    "region":"",
    "subject":"",
    "status":"open",
    "sort":"closing",
    "offset":0
  });
  React.useEffect(function (){
    if(route.isReady){
      let next = Object.assign({},coverage.queryFor(route.query),{
        "q":route.query.q || "",
        "region":route.query.region || "",
        "subject":route.query.subject || "",
        "status":route.query.status || "open",
        "sort":route.query.sort || "closing",
        "offset":0
      });
      setFilters(next);
      api.setInput(next);
    }
  },[route.isReady,route.asPath]);
  let today = mode == "today";
  let forecasts = mode == "forecasts";
  let issues = api.data.issues || [];
  let questions = api.data.questions || [];
  function change(key,value){
    let next = Object.assign({},filters,{"offset":0});
    next[key] = value;
    setFilters(next);
  }
  return (
    <section className="st-page st-civic-page">
      <h1 className="st-sr-only">{forecasts ? "Forecasts" : "Research"}</h1>
      <coverage.CoverageFilters/>
      {(mode == "issues") ? (
        <p className="st-muted-copy">
          Storylines bring together forecasting topics, published evidence and findings about a developing story.
        </p>) : null}
      <Status api={api}/>
      {issues.some(function (row){
        return row.example;
      }) ? (
        <p className="st-civic-example">
          Local example edition · sourced questions, with no fabricated participation.
        </p>) : null}
      {(api.owner.status == "ready") ? (
        <div>
          {forecasts ? (
            <div className="st-civic-forecast-grid">
              {questions.map(function (row){
                return (
                  <ForecastCard key={row.id} row={row}/>);
              })}
              {(questions.length == 0) ? (
                <p>No forecasts match these filters.</p>) : null}
            </div>) : (
            <div className="st-civic-issue-grid">
              {issues.map(function (row,index){
                return (
                  <IssueCard key={row.id} row={row} featured={today && (index == 0)}/>);
              })}
              {(issues.length == 0) ? (
                <p>No published storylines match these filters.</p>) : null}
            </div>)}
          {today ? (
            <section className="st-civic-section" id="latest">
              <div className="st-civic-section-heading">
                <h2>Closing soon</h2>
                <Link href="/topics" prefetch={false}>All forecasts →</Link>
              </div>
              <div className="st-civic-forecast-grid">
                {(api.data.closing || []).map(function (row){
                  return (
                    <ForecastCard key={row.id} row={row}/>);
                })}
              </div>
            </section>) : (
            <BrowsePagination api={api} filters={filters} setFilters={setFilters}/>)}
          <p className="st-civic-publisher">
            Editorial publisher: Auspolitics · Briefings are reviewed before publication.
          </p>
        </div>) : null}
    </section>);
}

// statstrade-web.feature.civic.pages/ReasoningForm [72] 
export function ReasoningForm({api,issueId,questions,existing,parent,onDone}){
  let [argument,setArgument] = React.useState(
    (existing && existing.content && existing.content.argument) || ""
  );
  let [implication,setImplication] = React.useState(
    (existing && existing.content && existing.content.implication) || ""
  );
  let [sources,setSources] = React.useState(((existing && existing.content && existing.content.sources) || []).map(function (s){
    return s.url;
  }).join("\n"));
  let [question,setQuestion] = React.useState((existing && existing.question_id) || "");
  let [error,setError] = React.useState(null);
  return (
    <form
      className="st-civic-form"
      onSubmit={function (event){
          event.preventDefault();
          setError(null);
          let m = {
            "argument":argument,
            "implication":implication,
            "sources":sources.split("\n").map(function (url){
                      return {"url":url.trim()};
                    }).filter(function (s){
                      return s.url;
                    }),
            "question_id":question ? question : null,
            "parent_id":parent || null
          };
          if(existing){
            m.id = existing.id;
            m.expected_revision = existing.revision_id;
          }
          api.mutations.submit_reasoning.mutateAsync({"issue_id":issueId,"m":m}).then(function (){
            onDone();
          }).catch(function (e){
            setError(e.message);
          });
        }}>
      <h3>
        {existing ? "Edit your reasoning" : (parent ? "Respond with reasoning" : "Contribute your reasoning")}
      </h3>
      <p>
        Your submission will be reviewed before it appears publicly. An approved version stays public while an edit is reviewed.
      </p>
      <label>
        Your argument
        <textarea
          aria-label="Your argument"
          required={true}
          minLength={10}
          maxLength={4000}
          value={argument}
          onChange={function (e){
              setArgument(e.target.value);
            }}/>
      </label>
      <label>
        What does this change?
        <textarea
          aria-label="What does this change?"
          required={true}
          minLength={5}
          maxLength={2000}
          value={implication}
          onChange={function (e){
              setImplication(e.target.value);
            }}/>
      </label>
      <label>
        Sources (one URL per line)
        <textarea
          aria-label="Sources (one URL per line)"
          value={sources}
          onChange={function (e){
              setSources(e.target.value);
            }}
          placeholder="https://…"/>
      </label>
      {(existing || parent) ? null : (
        <label>
          Related forecast (optional)
          <select
            aria-label="Related forecast (optional)"
            value={question}
            onChange={function (e){
                setQuestion(e.target.value);
              }}>
            <option value="">The broader storyline</option>
            {(questions || []).map(function (q){
              return (
                <option key={q.id} value={q.id}>{q.title}</option>);
            })}
          </select>
        </label>)}
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-cluster">
        <button
          className="st-primary-button"
          type="submit"
          disabled={api.busy}>Submit for review
        </button>
        <button
          className="st-secondary-button"
          type="button"
          onClick={onDone}>Cancel
        </button>
      </div>
    </form>);
}

// statstrade-web.feature.civic.pages/Issue [91] 
export function Issue({section}){
  let api = page_api.usePageApi("issue");
  let context = React.useContext(page_api.PageContext);
  let item = api.data.issue;
  let path = "/research/" + ((item && (item.shortcode || item.id)) || "");
  let route = router.useRouter();
  React.useEffect(function (){
    if(item && item.shortcode){
      let url = new URL(route.asPath,window.location.origin);
      let legacySections = {
        "#storyline-research":"read",
        "#storyline-chronology":"timeline",
        "#next":"topics",
        "#sources":"sources"
      };
      let legacySection = !section && Object.prototype.hasOwnProperty.call(legacySections,url.hash) && legacySections[url.hash];
      if(legacySection || (route.query.issue_id == item.id) || (route.query.issue_id == item.legacy_shortcode)){
        let nextSection = section || legacySection;
        url.pathname = ("/research/" + item.shortcode + (nextSection ? ("/" + nextSection) : ""));
        route.replace(
          url.pathname + url.search + (legacySection ? "" : url.hash),
          null,
          {"shallow":!legacySection}
        );
      }
    }
  },[
    item && item.id,
    item && item.shortcode,
    route.query.issue_id,
    section
  ]);
  let [form,setForm] = React.useState(null);
  let [notice,setNotice] = React.useState(null);
  let [error,setError] = React.useState(null);
  let [report,setReport] = React.useState(null);
  let [reason,setReason] = React.useState("");
  return (
    <section className="st-page st-civic-page st-storyline-published">
      <Status api={api}/>
      {item ? (
        <React.Fragment>
          <header className="st-civic-heading">
            <p className="st-kicker">{item.subjects.join(" / ")}</p>
            <h1>{item.title}</h1>
            <p className="st-civic-meta">
              {"Updated " + dateLabel(item.updated_at) + " · Published by " + item.publisher}
            </p>
            {item.example ? (
              <p className="st-civic-example">
                Local example storyline · forecasts use sourced resolution criteria.
              </p>) : null}
          </header>
          <artwork.EditorialImage image={item.image}/>
          <nav className="st-civic-tabs" aria-label="Storyline sections">
            {[
              ["","Overview"],
              ["read","Research"],
              ["timeline","Timeline"],
              ["topics","Topics"],
              ["sources","Sources"]
            ].map(function ([key,label]){
              return (
                <Link
                  key={key}
                  href={coverage.browseLink(path + (key ? ("/" + key) : ""),route.query.returnTo)}
                  prefetch={false}
                  aria-current={(key == (section || "")) ? "page" : null}>{label}
                </Link>);
            })}
          </nav>
          {context.actor ? (
            <button
              className="st-secondary-button"
              disabled={api.busy}
              onClick={function (){
                  api.mutations.follow_issue.mutateAsync({"issue_id":item.id,"enabled":!api.data.following}).catch(function (e){
                    setError(e.message);
                  });
                }}>
              {api.data.following ? "Unfollow storyline" : "Follow storyline"}
            </button>) : (
            <Link
              href={journey.signInHref(
                  ((typeof window) == "undefined") ? "/" : (window.location.pathname + window.location.search + window.location.hash)
                )}
              prefetch={false}>Sign in to follow or contribute
            </Link>)}
          {error ? (
            <p role="alert">{error}</p>) : null}
          {notice ? (
            <p role="status">{notice}</p>) : null}
          <section
            className="st-civic-section st-civic-briefing"
            id="briefing"
            hidden={Boolean(section)}>
            <div
              className={"st-storyline-home__lead" + (((api.data.questions || []).length > 0) ? " has-topics" : "")}>
              <div>
                <h2>At a glance</h2>
                <h3>What’s happening</h3>
                <p>{item.summary}</p>
                <h3>Why it matters</h3>
                <p>{item.importance}</p>
                <h3>What remains uncertain</h3>
                <p>{item.uncertainty}</p>
              </div>
              {((api.data.questions || []).length > 0) ? (
                <aside>
                  <h3>Related Topics</h3>
                  <ul>
                    {api.data.questions.map(function (q){
                      return (
                        <li key={q.id}>
                          <Link href={"/topics/" + (q.shortcode || q.id)} prefetch={false}>{q.title}</Link>
                        </li>);
                    })}
                  </ul>
                  <Link href={path + "/topics"}>All linked forecasts</Link>
                </aside>) : null}
            </div>
            <source_library.IssueContext issueId={item.id} section="overview"/>
          </section>
          {["read","timeline"].includes(section) ? (
            <source_library.IssueContext issueId={item.id} section={section}/>) : null}
          {(section == "sources") ? (
            <source_library.SourceLibrary
              issueId={item.id}
              fallback={((item.sources || []).length > 0) ? (
                  <section id="sources" className="st-civic-section"><h3>Sources</h3><Sources rows={item.sources}/></section>) : null}/>) : null}
          <section
            className="st-civic-section"
            id="next"
            hidden={!(section == "topics")}>
            <p className="st-kicker">02 / What happens next</p>
            <h2>Forecasting topics</h2>
            <p>
              Each topic asks a measurable question that helps explain this Storyline.
            </p>
            <div className="st-civic-forecast-grid">
              {(api.data.questions || []).map(function (q){
                return (
                  <ForecastCard row={q} key={q.id}/>);
              })}
            </div>
            {((api.data.questions || []).length == 0) ? (
              <p>No forecasting topics are linked to this Storyline yet.</p>) : null}
          </section>
          <section
            className="st-civic-section"
            id="perspectives"
            hidden={Boolean(section)}>
            <h2>Perspectives</h2>
            <p>
              Compare arguments about the Storyline and reply with evidence.
            </p>
            <discussion.Discussion issueId={item.id} perspectives={true}/>
            {(item.perspectives || []).filter(function (voice){
              return !voice.topic_id;
            }).map(function (voice,index){
              return (
                <article className="st-civic-reasoning" key={index}>
                  <p className="st-kicker">Selected perspective</p>
                  <h3>{voice.attribution}</h3>
                  <p>{voice.argument}</p>
                  <a href={voice.url} target="_blank" rel="noopener noreferrer">Original source ↗</a>
                </article>);
            })}
            {(api.data.articles || []).map(function (article){
              return (
                <article className="st-civic-reasoning" key={article.id}>
                  <p className="st-kicker">Published reporting</p>
                  <h3>
                    <Link href={"/newsroom/" + article.id} prefetch={false}>{article.headline}</Link>
                  </h3>
                  <p>{article.standfirst}</p>
                </article>);
            })}
            <h3>Community reasoning</h3>
            <p className="st-muted-copy">
              Contributions and responses are reviewed before publication.
            </p>
            {((api.data.contributions || []).length == 0) ? (
              <p>No community reasoning has been published yet.</p>) : null}
            {(api.data.contributions || []).map(function (entry){
              return (
                <article
                  className="st-civic-reasoning"
                  id={"reasoning-" + entry.id}
                  key={entry.id}>
                  <p className="st-kicker">
                    {entry.parent_id ? "Community response" : "Community reasoning"}
                  </p>
                  <h4>{entry.handle}</h4>
                  <p>{entry.content.argument}</p>
                  <p>
                    <strong>What this changes: </strong>
                    {entry.content.implication}
                  </p>
                  <Sources rows={entry.content.sources}/>
                  {entry.question_id ? (
                    <Link href={"/topics/" + entry.question_id} prefetch={false}>Related forecast →</Link>) : null}
                  {context.actor ? (
                    <div className="st-cluster">
                      {entry.parent_id ? null : (
                        <button
                          className="st-secondary-button"
                          onClick={function (){
                              setForm({"parent":entry.id});
                            }}>Respond
                        </button>)}
                      <button
                        className="st-secondary-button"
                        onClick={function (){
                            setReport(entry.id);
                            setReason("");
                          }}>Report
                      </button>
                    </div>) : null}
                </article>);
            })}
            {report ? (
              <form
                className="st-civic-form"
                onSubmit={function (event){
                    event.preventDefault();
                    api.mutations.report_reasoning.mutateAsync({"contribution_id":report,"reason":reason}).then(function (){
                      setReport(null);
                      setNotice("Report sent to the editors.");
                    }).catch(function (e){
                      setError(e.message);
                    });
                  }}>
                <label>
                  Reason for reporting
                  <textarea
                    aria-label="Reason for reporting"
                    required={true}
                    minLength={5}
                    maxLength={2000}
                    value={reason}
                    onChange={function (e){
                        setReason(e.target.value);
                      }}/>
                </label>
                <button className="st-primary-button" disabled={api.busy}>Send report</button>
                <button
                  type="button"
                  className="st-secondary-button"
                  onClick={function (){
                      setReport(null);
                    }}>Cancel
                </button>
              </form>) : null}
            {context.actor ? (
              <button
                className="st-primary-button"
                onClick={function (){
                    setForm({});
                  }}>Add reasoning
              </button>) : null}
            {form ? (
              <ReasoningForm
                key={(form.existing && form.existing.id) || form.parent || "new"}
                api={api}
                issueId={item.id}
                questions={api.data.questions}
                existing={form.existing}
                parent={form.parent}
                onDone={function (){
                    setForm(null);
                    setNotice(
                      "Your submissions are shown below. New text appears publicly after approval."
                    );
                  }}/>) : null}
            {((api.data.mine || []).length > 0) ? (
              <aside className="st-civic-my-submissions">
                <h3>Your submissions</h3>
                {api.data.mine.map(function (entry){
                  return (
                    <article key={entry.id}>
                      <span className="st-badge">{entry.status}</span>
                      <p>{entry.content.argument}</p>
                      {entry.review_note ? (
                        <p>{entry.review_note}</p>) : null}
                      {entry.removed ? (
                        <p>Removed by the editors.</p>) : (
                        <button
                          className="st-secondary-button"
                          onClick={function (){
                              setForm({"existing":entry});
                            }}>Edit reasoning
                        </button>)}
                    </article>);
                })}
              </aside>) : null}
            <Pagination api={api}/>
          </section>
        </React.Fragment>) : ((api.owner.status == "ready") ? (
        <div>
          <h1>Storyline unavailable</h1>
          <p>
            This storyline has not been published or has been withdrawn.
          </p>
        </div>) : null)}
    </section>);
}

// statstrade-web.feature.civic.pages/QuestionContext [172] 
export function QuestionContext(){
  let api = page_api.usePageApi("question-context");
  let issues = api.data.issues || [];
  return (issues.length > 0) ? (
    <nav
      className="st-civic-question-context"
      aria-label="Related storylines">
      {issues.map(function (issue){
        return (
          <Link
            href={"/research/" + (issue.shortcode || issue.id)}
            key={issue.id}
            prefetch={false}>{"← " + issue.title}
          </Link>);
      })}
    </nav>) : null;
}

// statstrade-web.feature.civic.pages/QuestionRelated [177] 
export function QuestionRelated(){
  let api = page_api.usePageApi("question-context");
  let issues = api.data.issues || [];
  let articles = api.data.articles || [];
  return (
    <section
      className="st-panel st-user-market-panel st-evidence-panel"
      aria-label="Related">
      <header className="st-user-call-section-heading">
        <div>
          <p className="st-section-label">Context and reading</p>
          <h2>Storylines</h2>
        </div>
      </header>
      <Status api={api}/>
      {((api.owner.status == "ready") && (issues.length == 0) && (articles.length == 0)) ? (
        <p className="st-muted-copy">No related storylines or articles yet.</p>) : null}
      {issues.map(function (issue){
        return (
          <article key={issue.id} className="st-civic-reasoning">
            <h3>
              <Link
                href={"/research/" + (issue.shortcode || issue.id)}
                prefetch={false}>{issue.title}
              </Link>
            </h3>
            <p>{issue.summary}</p>
            {issue.importance ? (
              <p><strong>Why it matters: </strong>{issue.importance}</p>) : null}
            {issue.uncertainty ? (
              <p>
                <strong>What remains uncertain: </strong>
                {issue.uncertainty}
              </p>) : null}
            <Link
              href={"/research/" + (issue.shortcode || issue.id)}
              prefetch={false}
              className="st-civic-text-link">Explore the storyline and discussion →
            </Link>
          </article>);
      })}
      {(articles.length > 0) ? (
        <div>
          <h3>Related articles</h3>
          {articles.map(function (article){
            return (
              <article className="st-civic-reasoning" key={article.id}>
                <h4>
                  <Link href={"/newsroom/" + article.id} prefetch={false}>{article.headline}</Link>
                </h4>
                <p>{article.standfirst}</p>
              </article>);
          })}
        </div>) : null}
    </section>);
}

// statstrade-web.feature.civic.pages/QuestionSources [194] 
export function QuestionSources(){
  let route = router.useRouter();
  let api = page_api.usePageApi("question-context");
  let issues = api.data.issues || [];
  return (
    <section
      className="st-panel st-user-market-panel st-evidence-panel"
      aria-label="Sources">
      <header className="st-user-call-section-heading"><h2>Sources</h2></header>
      <Status api={api}/>
      {route.query.topic_id ? (
        <source_library.SourceLibrary
          topicId={route.query.topic_id}
          fallback={(
              <div id="sources">
                {issues.map(function (issue){
                  return (
                    <Sources key={issue.id} rows={issue.sources}/>);
                })}
              </div>)}/>) : null}
    </section>);
}

// statstrade-web.feature.civic.pages/statusLabel [203] 
export function statusLabel(status){
  return ["subscription","vesting","trading"].includes(status) ? "open" : ((status == "discarded") ? "void" : status);
}

// statstrade-web.feature.civic.pages/ActivityContent [205] 
export function ActivityContent({api}){
  return (
    <section className="st-page st-civic-page">
      <header className="st-civic-heading">
        <p className="st-kicker">Your record</p>
        <h1>My activity</h1>
        <p>
          Followed storylines, your reasoning and the forecasts you have made.
        </p>
        <Link href="/account/profile" prefetch={false}>Edit profile →</Link>
      </header>
      <Status api={api}/>
      <section className="st-civic-section">
        <h2>Following</h2>
        {((api.data.followed || []).length == 0) ? (
          <p>Follow a storyline to keep its context close at hand.</p>) : null}
        <div className="st-civic-issue-grid">
          {(api.data.followed || []).map(function (row){
            return (
              <IssueCard key={row.id} row={row}/>);
          })}
        </div>
      </section>
      <section className="st-civic-section">
        <h2>Your reasoning</h2>
        {((api.data.contributions || []).length == 0) ? (
          <p>
            Your submitted reasoning and review status will appear here.
          </p>) : null}
        {(api.data.contributions || []).map(function (entry){
          return (
            <article className="st-civic-reasoning" key={entry.id}>
              <span className="st-badge">{entry.removed ? "removed" : entry.status}</span>
              <p>{entry.content.argument}</p>
              {entry.review_note ? (
                <p>{entry.review_note}</p>) : null}
              <Link
                href={"/research/" + (entry.issue_shortcode || entry.issue_id)}
                prefetch={false}>Open storyline and manage submission →
              </Link>
            </article>);
        })}
      </section>
      <section className="st-civic-section">
        <h2>Your forecasts</h2>
        {(((api.data.predictions || []).length + (api.data.forecasts || []).length) == 0) ? (
          <p>
            No forecasts yet. Read a question and its resolution criteria before making a call.
          </p>) : null}
        {(api.data.predictions || []).concat(api.data.forecasts || []).map(function (entry){
          return (
            <article className="st-civic-forecast" key={entry.id}>
              <span className="st-badge">{statusLabel(entry.status)}</span>
              <h3>
                <Link href={"/topics/" + entry.id} prefetch={false}>{entry.title}</Link>
              </h3>
              {entry.total_spend ? (
                <p>{entry.total_spend + " Auspolitics points committed"}</p>) : null}
              {entry.refunded ? (
                <p>Entry refunded</p>) : null}
              {entry.oracle_result ? (
                <p>{"Outcome: " + entry.oracle_result}</p>) : null}
            </article>);
        })}
      </section>
      <Pagination api={api}/>
    </section>);
}

// statstrade-web.feature.civic.pages/Activity [216] 
export function Activity(){
  let api = page_api.usePageApi("activity");
  return (
    <ActivityContent api={api}/>);
}

// statstrade-web.feature.civic.pages/PublicationContext [218] 
export function PublicationContext(){
  let api = page_api.usePageApi("publication-context");
  return (
    <nav
      className="st-civic-question-context"
      aria-label="Related storylines">
      {(api.data.issues || []).map(function (issue){
        return (
          <Link
            href={"/research/" + (issue.shortcode || issue.id)}
            key={issue.id}
            prefetch={false}>{"← " + issue.title}
          </Link>);
      })}
    </nav>);
}