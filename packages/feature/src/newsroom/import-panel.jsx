import React from 'react'

import * as media from '@statstrade/feature/newsroom/media-editor.jsx'

import * as mfa from '@statstrade/feature/auth/editorial-mfa.jsx'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.newsroom.import-panel/RevisionChanges [3] 
export function RevisionChanges({before,after}){
  if(!before){
    return (
      <p>First import of this topic. It will be created privately.</p>);
  }
  let changes = [];
  ["headline","summary","subjects","regions"].forEach(function (key){
    if(!(JSON.stringify(before.topic[key]) == JSON.stringify(after.topic[key]))){
      changes.push("Topic " + key);
    }
  });
  after.revisions.forEach(function (revision){
    let old = before.revisions.find(function (row){
      return row.question_id == revision.question_id;
    });
    if(!(JSON.stringify(old && old.bundle) == JSON.stringify(revision.bundle))){
      changes.push(
        (old ? "Updated reviewed question/reporting: " : "New reviewed question/reporting: ") + revision.bundle.prediction.question
      );
    }
  });
  before.revisions.forEach(function (revision){
    if(!after.revisions.some(function (row){
      return row.question_id == revision.question_id;
    })){
      changes.push(
        "No longer export-ready: " + revision.bundle.prediction.question
      );
    }
  });
  return (
    <section className="st-panel">
      <h4>Changes since the last import</h4>
      {(changes.length == 0) ? (
        <p>
          No reporting or topic changes. Re-importing the same snapshot is safe.
        </p>) : (
        <ul>
          {changes.map(function (value,index){
            return (
              <li key={index}>{value}</li>);
          })}
        </ul>)}
      <p>
        Existing published reporting stays in place until the new revision is reviewed and published.
      </p>
    </section>);
}

// statstrade-web.feature.newsroom.import-panel/ImportPanel [12] 
export function ImportPanel(){
  let entry = React.useContext(auth.AuthEntryContext);
  let [open,setOpen] = React.useState(false);
  let [state,setState] = React.useState(null);
  let [connection,setConnection] = React.useState("");
  let [organization,setOrganization] = React.useState("");
  let [desk,setDesk] = React.useState("");
  let [fromFile,setFromFile] = React.useState(false);
  let [topics,setTopics] = React.useState([]);
  let [query,setQuery] = React.useState("");
  let [after,setAfter] = React.useState(null);
  let [preview,setPreview] = React.useState(null);
  let [reason,setReason] = React.useState("");
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [message,setMessage] = React.useState(null);
  function request(operation,body){
    setBusy(true);
    setError(null);
    return fetch("/api/newsroom/" + operation,{
      "method":"POST",
      "headers":{
            "Authorization":"Bearer " + (entry && entry.session && entry.session.access_token),
            "Content-Type":"application/json"
          },
      "body":JSON.stringify(body || {})
    }).then(async function (res){
      let data = await res.json();
      if(!res.ok){
        throw new Error(data.error || "Import request failed");
      }
      return data;
    }).catch(function (e){
      setError(e.message);
      throw e;
    }).finally(function (){
      setBusy(false);
    });
  }
  function refresh(){
    return request("connections",{}).then(setState);
  }
  function previewFile(event){
    let file = event.target.files[0];
    setPreview(null);
    setError(null);
    if(file){
      if(file.size > 5000000){
        setError("Choose a topic export under 5 MB.");
        return;
      }
      file.text().then(function (text){
        return request("preview-file",{"bundle":JSON.parse(text)});
      }).then(function (bundle){
        setFromFile(true);
        setPreview(bundle);
      }).catch(function (e){
        setError(e.message);
      });
    }
  }
  function load(cursor){
    request("topics",{"connection":connection,"q":query,"after":cursor}).then(function (data){
      setTopics(data.items);
      setAfter(data.next);
    }).catch(function (){
      null;
    });
  }
  let previous = preview && state && state.imports.find(function (item){
    return (item.bundle.source_instance == preview.source_instance) && (item.bundle.topic.id == preview.topic.id);
  });
  let selectedDesk = ((state && state.mapping.desks) || []).find(function (d){
    return d.id == desk;
  });
  return (
    <section className="st-panel st-topic-import">
      <button
        className="st-secondary-button"
        onClick={function (){
            setOpen(!open);
            if(!open){
              refresh().catch(function (){
                null;
              });
            }
          }}>Import from Newsroom
      </button>
      {open ? (
        <div>
          <h2>Newsroom topics</h2>
          <p>
            Import privately, preview the reader experience, then review and publish. Forecasts remain draft candidates until separately activated.
          </p>
          {error ? (
            <p role="alert">{error}</p>) : null}
          {message ? (
            <p role="status">{message}</p>) : null}
          <mfa.EditorialMFA/>
          {state ? (
            <div>
              <label>
                Topic export file
                <input
                  type="file"
                  accept=".json,application/json"
                  disabled={busy}
                  onChange={previewFile}/>
              </label>
              <p>
                Choose a Newsroom topic export to inspect its sources and forecast rules before importing a private draft.
              </p>
              <label>
                Source desk
                <select
                  value={connection}
                  onChange={function (e){
                      setConnection(e.target.value);
                      setTopics([]);
                      setPreview(null);
                    }}>
                  <option value="">Choose a configured connection</option>
                  {state.connections.map(function (c){
                    return (
                      <option key={c.id} value={c.id} disabled={!c.configured}>{c.label + (c.configured ? "" : " · setup required")}</option>);
                  })}
                </select>
              </label>
              {(state.connections.length == 0) ? (
                <p>
                  An administrator must configure a desk export connection. No source key is stored in this browser.
                </p>) : null}
              <form
                onSubmit={function (e){
                    e.preventDefault();
                    load(null);
                  }}>
                <label>
                  Find topics
                  <input
                    value={query}
                    maxLength={200}
                    onChange={function (e){
                        setQuery(e.target.value);
                      }}/>
                </label>
                <button disabled={busy || !connection}>Search Newsroom</button>
              </form>
              {topics.map(function (topic){
                return (
                  <article key={topic.id} className="st-panel">
                    <h3>{topic.headline}</h3>
                    <p>{topic.summary}</p>
                    <button
                      disabled={busy}
                      onClick={function (){
                          request("preview",{"connection":connection,"topic_id":topic.id}).then(function (bundle){
                            setFromFile(false);
                            setPreview(bundle);
                          }).catch(function (){
                            null;
                          });
                        }}>Inspect topic
                    </button>
                  </article>);
              })}
              {after ? (
                <button
                  disabled={busy}
                  onClick={function (){
                      load(after);
                    }}>Next topics
                </button>) : null}
              {preview ? (
                <section className="st-panel">
                  <h3>{preview.topic.headline}</h3>
                  <p>{preview.topic.summary}</p>
                  <RevisionChanges before={previous && previous.bundle} after={preview}/>
                  <p>
                    {preview.revisions.length + " reviewed revisions ready; " + preview.blocked.length + " blocked questions."}
                  </p>
                  {preview.revisions.map(function (revision){
                    return (
                      <details key={revision.question_id}>
                        <summary>{revision.bundle.article.headline}</summary>
                        <p>{revision.bundle.article.standfirst}</p>
                        <pre className="st-import-copy">{revision.bundle.article.markdown}</pre>
                        <h4>Forecast draft</h4>
                        <p>{revision.bundle.prediction.question}</p>
                        <p>{revision.bundle.prediction.criteria}</p>
                      </details>);
                  })}
                  {preview.blocked.map(function (b){
                    return (
                      <p key={b.question_id}>{b.reason}</p>);
                  })}
                  <label>
                    Destination publisher
                    <select
                      value={organization}
                      onChange={function (e){
                          setOrganization(e.target.value);
                          setDesk("");
                        }}>
                      <option value="">Choose publisher</option>
                      {state.mapping.organizations.map(function (o){
                        return (
                          <option key={o.id} value={o.id}>{o.title}</option>);
                      })}
                    </select>
                  </label>
                  <label>
                    Destination desk and edition
                    <select
                      value={desk}
                      onChange={function (e){
                          setDesk(e.target.value);
                        }}>
                      <option value="">Choose desk</option>
                      {state.mapping.desks.filter(function (d){
                        return d.organization_id == organization;
                      }).map(function (d){
                        return (
                          <option key={d.id} value={d.id}>{d.label}</option>);
                      })}
                    </select>
                  </label>
                  <button
                    className="st-primary-button"
                    disabled={busy || !selectedDesk}
                    onClick={function (){
                        request(fromFile ? "import-file" : "import",Object.assign({
                          "organization_id":organization,
                          "desk_id":desk,
                          "edition_id":selectedDesk && selectedDesk.edition_id
                        },fromFile ? {"bundle":preview} : {"connection":connection,"topic_id":preview.topic.id})).then(function (result){
                          setMessage(
                            "Topic imported as a private draft. Complete its briefing before publishing."
                          );
                          setPreview(null);
                          refresh();
                        }).catch(function (){
                          null;
                        });
                      }}>Import private draft
                  </button>
                </section>) : null}
              <media.MediaEditor
                publications={state.mapping.publications}
                submissions={state.mapping.submissions}/>
              <h3>Imported drafts and revisions</h3>
              <label>
                Review reason
                <input
                  value={reason}
                  maxLength={2000}
                  onChange={function (e){
                      setReason(e.target.value);
                    }}/>
              </label>
              {state.imports.map(function (item){
                return (
                  <article key={item.id} className="st-panel">
                    <h3>{item.bundle.topic.headline}</h3>
                    <p>{item.status}</p>
                    <a href={"/admin/editorial/preview/" + item.id}>Preview reader screens ↗</a>
                    <a
                      href={"/research/" + (item.issue_shortcode || item.issue_id)}>Open published storyline ↗
                    </a>
                    <p>
                      Draft briefings are edited in the editorial desk; articles remain private until published.
                    </p>
                    {["approve","publish","withdraw"].map(function (operation){
                      return (
                        <button
                          key={operation}
                          disabled={busy || !reason.trim() || ((operation == "approve") && !(item.status == "draft")) || ((operation == "publish") && (!(item.status == "approved") || (item.children.length == 0))) || ((operation == "withdraw") && !(item.status == "published"))}
                          onClick={function (){
                              request(operation,{"id":item.id,"reason":reason}).then(function (){
                                setMessage("Editorial action completed.");
                                refresh();
                              }).catch(function (){
                                null;
                              });
                            }}>
                          {(operation == "approve") ? "Approve draft" : ((operation == "publish") ? "Publish reporting" : "Withdraw reporting")}
                        </button>);
                    })}
                  </article>);
              })}
            </div>) : null}
        </div>) : null}
    </section>);
}