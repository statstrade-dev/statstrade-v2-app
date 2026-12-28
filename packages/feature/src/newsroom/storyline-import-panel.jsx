import React from 'react'

import * as mfa from '@statstrade/feature/auth/editorial-mfa.jsx'

import * as edition from '@statstrade/feature/civic/storyline-edition.jsx'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.newsroom.storyline-import-panel/StorylineImportPanel [7] 
export function StorylineImportPanel(){
  let entry = React.useContext(auth.AuthEntryContext);
  let [state,setState] = React.useState(null);
  let [organization,setOrganization] = React.useState("");
  let [desk,setDesk] = React.useState("");
  let [connection,setConnection] = React.useState("");
  let [ready,setReady] = React.useState([]);
  let [imports,setImports] = React.useState([]);
  let [preview,setPreview] = React.useState(null);
  let [selected,setSelected] = React.useState(null);
  let [choices,setChoices] = React.useState({});
  let [reason,setReason] = React.useState("");
  let [releaseUser,setReleaseUser] = React.useState("");
  let [confirmed,setConfirmed] = React.useState(false);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState("");
  let [notice,setNotice] = React.useState("");
  function request(operation,payload){
    return fetch("/api/newsroom/" + operation,{
      "method":"POST",
      "headers":{
            "Authorization":"Bearer " + (entry && entry.session && entry.session.access_token),
            "Content-Type":"application/json"
          },
      "body":JSON.stringify(Object.assign({"organization_id":organization},payload))
    }).then(async function (response){
      let result = await response.json();
      if(!response.ok){
        throw new Error(result.error);
      }
      return result;
    });
  }
  function perform(work){
    setBusy(true);
    setError("");
    setNotice("");
    return work().catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function loadImports(){
    return request("storylines-list",{}).then(function (data){
      setImports(data.imports);
    });
  }
  function inspect(id){
    return request("storylines-inspect",{"id":id}).then(function (data){
      setSelected(data);
      setChoices({});
      setConfirmed(false);
    });
  }
  let currentDesk = ((state && state.mapping.desks) || []).find(function (row){
    return desk == row.id;
  });
  let stale = selected && !(JSON.stringify(selected.base) == JSON.stringify(selected.current));
  return (
    <section className="st-panel">
      <h2>Storyline submissions</h2>
      {error ? (
        <p role="alert">{error}</p>) : null}
      {notice ? (
        <p role="status">{notice}</p>) : null}
      <mfa.EditorialMFA/>
      <button
        type="button"
        disabled={busy}
        onClick={function (){
            perform(function (){
              return request("connections",{}).then(setState);
            });
          }}>Load Newsroom connections
      </button>
      {state ? (
        <div>
          <label>
            Publisher
            <select
              value={organization}
              onChange={function (e){
                  setOrganization(e.target.value);
                  setDesk("");
                  setImports([]);
                  setSelected(null);
                }}>
              <option value="">Choose publisher</option>
              {state.mapping.organizations.map(function (org){
                return (
                  <option key={org.id} value={org.id}>{org.title}</option>);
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
          <label>
            Source desk
            <select
              value={connection}
              onChange={function (e){
                  setConnection(e.target.value);
                  setReady([]);
                  setPreview(null);
                }}>
              <option value="">Choose connection</option>
              {state.connections.map(function (c){
                return (
                  <option key={c.id} value={c.id} disabled={!c.configured}>{c.label}</option>);
              })}
            </select>
          </label>
          <button
            disabled={busy || !connection}
            onClick={function (){
                perform(function (){
                  return request("storylines-ready",{"connection":connection}).then(function (data){
                    setReady(data.items);
                  });
                });
              }}>Find ready revisions
          </button>
          {ready.map(function (item){
            return (
              <article key={item.id} className="st-panel">
                <h3>{item.title}</h3>
                <p>{item.created_at}</p>
                <button
                  disabled={busy}
                  onClick={function (){
                      perform(function (){
                        return request(
                          "storylines-preview",
                          {"connection":connection,"revision_id":item.id}
                        ).then(setPreview);
                      });
                    }}>Preview ready revision
                </button>
              </article>);
          })}
          {preview ? (
            <section className="st-panel">
              <h3>{preview.briefing.title}</h3>
              <p>{preview.briefing.summary}</p>
              <p>{preview.briefing.importance}</p>
              <p>{preview.briefing.uncertainty}</p>
              <edition.Reader doc={preview.document}/>
              <button
                disabled={busy || !currentDesk}
                onClick={function (){
                    perform(async function (){
                      let result = await request("storylines-import",{
                        "connection":connection,
                        "revision_id":preview.revision_id,
                        "desk_id":desk,
                        "edition_id":currentDesk.edition_id
                      });
                      setPreview(null);
                      await inspect(result.id);
                      await loadImports();
                      setNotice("Imported privately.");
                    });
                  }}>Import private revision
              </button>
            </section>) : null}
          <button
            disabled={busy || !organization}
            onClick={function (){
                perform(loadImports);
              }}>Load imported revisions
          </button>
          {imports.map(function (row){
            return (
              <p key={row.id}>
                <button
                  disabled={busy}
                  onClick={function (){
                      perform(function (){
                        return inspect(row.id);
                      });
                    }}>{row.title}
                </button>
                 · 
                {row.status}
              </p>);
          })}
          {selected ? (
            <section className="st-panel">
              <h3>{selected.bundle.briefing.title}</h3>
              <p>{selected.status}</p>
              {selected.review_note ? (
                <p>{selected.review_note}</p>) : null}
              <details>
                <summary>Compare current and proposed briefing, sources and Topics</summary>
                <h4>Current destination</h4>
                <pre className="st-import-copy">
                  {JSON.stringify({
                    "briefing":selected.current.briefing,
                    "topics":selected.current.topics,
                    "edition":selected.published && selected.published.document
                  },null,2)}
                </pre>
                <h4>Proposed edition</h4>
                <pre className="st-import-copy">{JSON.stringify(selected.bundle,null,2)}</pre>
              </details>
              {selected.bundle.proposals.map(function (proposal){
                return (
                  <label key={proposal.id}>
                    {proposal.data.title}
                    <select
                      disabled={busy || !(selected.status == "pending")}
                      value={choices[proposal.id] || ""}
                      onChange={function (e){
                          let next = Object.assign({},choices);
                          next[proposal.id] = e.target.value;
                          setChoices(next);
                        }}>
                      <option value="">Choose destination</option>
                      <option value="create">Create private draft or reuse its previous mapping</option>
                      {selected.available_topics.map(function (topic){
                        return (
                          <option key={topic.id} value={topic.id}>{topic.title + " · " + topic.status}</option>);
                      })}
                    </select>
                  </label>);
              })}
              <details>
                <summary>Delegate release of this revision</summary>
                <p>
                  Prepare Topic mappings before the assigned publisher reviews the Storyline.
                </p>
                <label>
                  Statstrade account ID
                  <input
                    value={releaseUser}
                    onChange={function (e){
                        setReleaseUser(e.target.value);
                      }}/>
                </label>
                <button
                  type="button"
                  disabled={busy || !releaseUser.trim() || !["pending","approved"].includes(selected.status)}
                  onClick={function (){
                      perform(async function (){
                        await request(
                          "storylines-grant_release",
                          {"id":selected.id,"user_id":releaseUser.trim()}
                        );
                        setReleaseUser("");
                        await inspect(selected.id);
                      });
                    }}>Grant release access
                </button>
                {(selected.release_users || []).map(function (user){
                  return (
                    <p key={user}>
                      {user}
                       
                      <button
                        type="button"
                        disabled={busy}
                        onClick={function (){
                            perform(async function (){
                              await request(
                                "storylines-revoke_release",
                                {"id":selected.id,"user_id":user}
                              );
                              await inspect(selected.id);
                            });
                          }}>Revoke
                      </button>
                    </p>);
                })}
              </details>
              <label>
                Review note
                <input
                  value={reason}
                  maxLength={2000}
                  onChange={function (e){
                      setReason(e.target.value);
                    }}/>
              </label>
              {stale ? (
                <p>
                  The destination changed. Compare this revision with the current content before reviewing again.
                </p>) : null}
              {(selected.status == "approved") ? (
                <label>
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={function (e){
                        setConfirmed(e.target.checked);
                      }}/>
                  Publish source revision 
                  <code>{selected.source_revision}</code>
                </label>) : null}
              {[
                ["prepare","Prepare Topic mappings"],
                ["approve","Approve revision"],
                ["request_changes","Request changes"],
                ["refresh_review","Refresh review baseline"],
                ["publish","Publish Storyline"]
              ].map(function (action){
                let op = action[0];
                return (
                  <button
                    key={op}
                    disabled={busy || !reason.trim() || (selected.status == "published") || (selected.status == "changes_requested") || ((op == "refresh_review") && !stale) || ((op == "publish") && (!confirmed || stale || !(selected.status == "approved"))) || (["prepare","approve"].includes(op) && (stale || !(selected.status == "pending") || selected.bundle.proposals.some(function (p){
                        return !choices[p.id];
                      })))}
                    onClick={function (){
                        perform(async function (){
                          let topics = {};
                          Object.keys(choices).forEach(function (key){
                            topics[key] = ((choices[key] == "create") ? null : choices[key]);
                          });
                          await request("storylines-" + op,{
                            "id":selected.id,
                            "reason":reason,
                            "topics":topics,
                            "confirmed_revision":confirmed ? selected.source_revision : null
                          });
                          await inspect(selected.id);
                          await loadImports();
                          setNotice("Storyline review updated.");
                        });
                      }}>{action[1]}
                  </button>);
              })}
              {(selected.status == "published") ? (
                <p>
                  <a href={"/research/" + selected.issue_id}>Open published Storyline ↗</a>
                </p>) : null}
            </section>) : null}
        </div>) : null}
    </section>);
}