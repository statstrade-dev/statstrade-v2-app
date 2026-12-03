import React from 'react'

import * as edition from '@statstrade/feature/civic/storyline-edition.jsx'

import * as curves from '@statstrade/feature/reputation/curve-presets.jsx'

import * as editorial from '@statstrade/feature/civic/editorial.jsx'

import * as market from '@statstrade/feature/reputation/market-context.jsx'

import * as sources from '@statstrade/feature/civic/source-library.jsx'

import * as hub from '@statstrade/feature/civic/knowledge-api.jsx'

import * as timeline from '@statstrade/feature/civic/storyline-timeline.jsx'

// statstrade-web.feature.civic.knowledge-management/localDate [3] 
export function localDate(value){
  if(!value){
    return "";
  }
  let date = new Date(value);
  if(Number.isNaN(date.getTime())){
    return "";
  }
  return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0,16);
}

// statstrade-web.feature.civic.knowledge-management/MultiSelect [8] 
export function MultiSelect({label,options,value,onChange}){
  return (
    <label>
      {label}
      <select
        multiple={true}
        aria-label={label}
        value={value || []}
        onChange={function (e){
            onChange(Array.from(e.target.selectedOptions).map(function (o){
              return o.value;
            }));
          }}>
        {options.map(function (item){
          return (
            <option key={item.id} value={item.id}>{item.title}</option>);
        })}
      </select>
    </label>);
}

// statstrade-web.feature.civic.knowledge-management/TopicEditor [11] 
export function TopicEditor({api,row,areas,done}){
  let [key] = React.useState(function (){
    return crypto.randomUUID();
  });
  let [values,setValues] = React.useState({
    "description":row.description || "",
    "format":row.format || "binary",
    "regions":row.regions || [],
    "closes":localDate(row.closes_at),
    "rules":row.rules || "",
    "title":row.title || "",
    "opens":localDate(row.opens_at),
    "resolution":localDate(row.resolution_at || row.resolution_estimate),
    "summary":row.summary || "",
    "issue_ids":row.issue_ids || [],
    "subjects":row.subjects || [],
    "places":hub.listText(row.places),
    "national_relevance":true == row.national_relevance,
    "outcomes":(row.outcomes || []).map(function (o){
        return o.title || o.name;
      }).join("\n")
  });
  let [rewardCurve,setRewardCurve] = React.useState({
    "preset_id":"custom",
    "custom":{"type":"smoothstep","bonus":0.3,"coefficients":{}}
  });
  let [error,setError] = React.useState(null);
  let locked = row.id && !(row.status == "draft");
  function change(name,value){
    setValues(function (old){
      let next = Object.assign({},old);
      next[name] = value;
      return next;
    });
  }
  return (
    <form
      className="st-civic-form st-knowledge-editor"
      onSubmit={function (e){
          e.preventDefault();
          setError(null);
          if(!row.id && !rewardCurve){
            setError("Choose a valid reward curve.");
            return;
          }
          let data = Object.assign({},values,{
            "resolution_at":new Date(values.resolution).toISOString(),
            "creation_key":key,
            "reward_curve":row.id ? null : rewardCurve,
            "closes_at":new Date(values.closes).getTime(),
            "expected_revision":row.revision,
            "places":hub.splitList(values.places),
            "opens_at":new Date(values.opens).getTime(),
            "native_revision":row.native_revision,
            "outcomes":values.outcomes.split("\n").map(function (s){
                      return s.trim();
                    }).filter(Boolean)
          });
          api.command({"op":"save_topic","topic_id":row.id,"data":data}).then(done).catch(function (e){
            setError(e.message);
          });
        }}>
      <header>
        <p className="st-section-label">{locked ? market.phaseLabel(row.status) : "Draft question"}</p>
        <h2>{row.id ? "Edit topic" : "Create topic"}</h2>
      </header>
      <label>
        Prediction question
        <input
          required={true}
          maxLength={300}
          readOnly={locked}
          value={values.title}
          onChange={function (e){
              change("title",e.target.value);
            }}/>
      </label>
      <label>
        Description
        <textarea
          maxLength={5000}
          readOnly={locked}
          value={values.description}
          onChange={function (e){
              change("description",e.target.value);
            }}/>
      </label>
      <label>
        Resolution criteria
        <textarea
          required={true}
          maxLength={5000}
          readOnly={locked}
          value={values.rules}
          onChange={function (e){
              change("rules",e.target.value);
            }}/>
      </label>
      <div className="st-knowledge-fields">
        <label>
          Opens
          <input
            type="datetime-local"
            required={true}
            readOnly={locked}
            value={values.opens}
            onChange={function (e){
                change("opens",e.target.value);
              }}/>
        </label>
        <label>
          Closes
          <input
            type="datetime-local"
            required={true}
            readOnly={locked}
            value={values.closes}
            onChange={function (e){
                change("closes",e.target.value);
              }}/>
        </label>
        <label>
          Expected resolution
          <input
            type="datetime-local"
            required={true}
            value={values.resolution}
            onChange={function (e){
                change("resolution",e.target.value);
              }}/>
        </label>
        <label>
          Outcomes
          <select
            aria-label="Outcomes"
            disabled={locked}
            value={values.format}
            onChange={function (e){
                change("format",e.target.value);
              }}>
            <option value="binary">Yes / No</option>
            <option value="multiple">Multiple outcomes</option>
          </select>
        </label>
      </div>
      {(values.format == "multiple") ? (
        <label>
          Outcome names (one per line)
          <textarea
            required={true}
            readOnly={locked}
            value={values.outcomes}
            onChange={function (e){
                change("outcomes",e.target.value);
              }}/>
        </label>) : null}
      <label>
        Context summary
        <textarea
          maxLength={5000}
          value={values.summary}
          onChange={function (e){
              change("summary",e.target.value);
            }}/>
      </label>
      <div className="st-knowledge-fields">
        <MultiSelect
          label="Categories"
          options={(api.data.categories || []).filter(function (c){
              return !c.archived || values.subjects.includes(c.name);
            }).map(function (c){
              return {"id":c.name,"title":c.name};
            })}
          value={values.subjects}
          onChange={function (v){
              change("subjects",v);
            }}/>
        <MultiSelect
          label="Affected regions"
          options={areas}
          value={values.regions}
          onChange={function (v){
              change("regions",v);
            }}/>
        <MultiSelect
          label="Related storylines"
          options={api.data.issues}
          value={values.issue_ids}
          onChange={function (v){
              change("issue_ids",v);
            }}/>
      </div>
      <p className="st-muted-copy">
        Link this topic to the Storylines it helps explain. A topic can support more than one Storyline.
      </p>
      <label>
        Affected places
        <input
          placeholder="Bondi, Sydney"
          value={values.places}
          onChange={function (e){
              change("places",e.target.value);
            }}/>
      </label>
      <label className="st-knowledge-check">
        <input
          type="checkbox"
          checked={values.national_relevance}
          onChange={function (e){
              change("national_relevance",e.target.checked);
            }}/>
        National relevance
      </label>
      {!row.id ? (
        <curves.CurvePresetEditor
          creation={true}
          onChange={setRewardCurve}
          question={{"id":"new-topic"}}
          api={{
              "data":{
                    "market":{
                          "is_admin":true,
                          "curve_preset":"custom",
                          "curve_definition":{"type":"smoothstep","bonus":0.3,"coefficients":{}},
                          "curve_options":{
                                "presets":api.data.curve_presets || [],
                                "custom_limits":{"max_bonus":1,"min_shape":0.1,"max_shape":10}
                              }
                        }
                  }
            }}/>) : null}
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-content-actions">
        <button className="st-primary-button" disabled={api.busy}>{row.id ? "Save topic" : "Create draft topic"}</button>
        <button
          type="button"
          className="st-secondary-button"
          disabled={api.busy}
          onClick={done}>Cancel
        </button>
        <a href="/admin/markets">Question settings ↗</a>
      </div>
    </form>);
}

// statstrade-web.feature.civic.knowledge-management/TopicManager [44] 
export function TopicManager({api,areas}){
  let [editing,setEditing] = React.useState(null);
  let [query,setQuery] = React.useState("");
  let rows = (api.data.topics || []).filter(function (row){
    return row.title.toLowerCase().includes(query.toLowerCase());
  });
  return (
    <section>
      <div className="st-knowledge-heading">
        <div>
          <h2>Topics</h2>
          <p>Forecasting questions that help explain a Storyline.</p>
        </div>
        <button
          className="st-primary-button"
          onClick={function (){
              setEditing({});
            }}>Create topic
        </button>
      </div>
      {editing ? (
        <TopicEditor
          key={editing.id || "new"}
          api={api}
          row={editing}
          areas={areas}
          done={function (){
              setEditing(null);
            }}/>) : null}
      <input
        className="st-knowledge-search"
        aria-label="Search topics"
        placeholder="Search prediction questions"
        value={query}
        onChange={function (e){
            setQuery(e.target.value);
          }}/>
      <div className="st-knowledge-list">
        {rows.map(function (row){
          return (
            <article key={row.id} className="st-knowledge-row">
              <div>
                <span className="st-badge">{market.phaseLabel(row.status)}</span>
                <h3>{row.title}</h3>
                <p>{(row.subjects || []).join(" · ")}</p>
                <div className="st-knowledge-dates">
                  <span>
                    {"Opens " + (row.opens_at ? new Date(row.opens_at).toLocaleDateString("en-AU") : "—")}
                  </span>
                  <span>
                    {"Closes " + (row.closes_at ? new Date(row.closes_at).toLocaleDateString("en-AU") : "—")}
                  </span>
                  <span>
                    {(row.issue_ids || []).length + " storylines · " + row.source_count + " sources"}
                  </span>
                </div>
              </div>
              <div className="st-content-actions">
                <button
                  className="st-secondary-button"
                  onClick={function (){
                      setEditing(row);
                    }}>Edit topic
                </button>
                <a href={"/topics/" + row.id}>Open ↗</a>
              </div>
            </article>);
        })}
      </div>
      {(rows.length == 0) ? (
        <p className="st-muted-copy">No topics match this view.</p>) : null}
    </section>);
}

// statstrade-web.feature.civic.knowledge-management/IssueProposal [56] 
export function IssueProposal({api,areas,done}){
  let [title,setTitle] = React.useState("");
  let [summary,setSummary] = React.useState("");
  let [category,setCategory] = React.useState("");
  let [id] = React.useState(function (){
    return crypto.randomUUID();
  });
  return (
    <form
      className="st-civic-form"
      onSubmit={function (e){
          e.preventDefault();
          api.command({
            "op":"create_issue",
            "data":{
                      "id":id,
                      "title":title,
                      "summary":summary,
                      "status":"proposed",
                      "subjects":[category],
                      "regions":[]
                    }
          }).then(done).catch(function (){
            null;
          });
        }}>
      <h2>Create storyline</h2>
      <label>
        Storyline title
        <input
          required={true}
          maxLength={300}
          value={title}
          onChange={function (e){
              setTitle(e.target.value);
            }}/>
      </label>
      <label>
        Summary
        <textarea
          required={true}
          maxLength={5000}
          value={summary}
          onChange={function (e){
              setSummary(e.target.value);
            }}/>
      </label>
      <label>
        Category
        <select
          aria-label="Category"
          required={true}
          value={category}
          onChange={function (e){
              setCategory(e.target.value);
            }}>
          <option value="">Choose category</option>
          {(api.data.categories || []).filter(function (c){
            return !c.archived;
          }).map(function (c){
            return (
              <option key={c.name} value={c.name}>{c.name}</option>);
          })}
        </select>
      </label>
      <div className="st-content-actions">
        <button className="st-primary-button" disabled={api.busy}>Create storyline</button>
        <button type="button" className="st-secondary-button" onClick={done}>Cancel</button>
      </div>
    </form>);
}

// statstrade-web.feature.civic.knowledge-management/UpdateEditor [63] 
export function UpdateEditor({api,row}){
  let [title,setTitle] = React.useState("");
  let [body,setBody] = React.useState("");
  let [url,setUrl] = React.useState("");
  let [date,setDate] = React.useState(localDate(Date.now()));
  let [notice,setNotice] = React.useState(null);
  let [error,setError] = React.useState(null);
  let [category,setCategory] = React.useState("general");
  let [selected,setSelected] = React.useState("all");
  let entries = row.updates || [];
  let visible = timeline.visibleEntries(entries,selected);
  return (
    <section className="st-knowledge-updates">
      <h3>Post an update</h3>
      <p>
        Post a sourced development to the Storyline. Its timeline uses the date the event happened.
      </p>
      <form
        className="st-civic-form"
        onSubmit={function (e){
            e.preventDefault();
            let submitter = e.nativeEvent.submitter;
            let publishNow = Boolean(
              submitter && (submitter.value == "publish") && (row.status == "published")
            );
            setError(null);
            setNotice(null);
            api.command({
              "op":"add_update",
              "issue_id":row.id,
              "data":{
                    "title":title,
                    "body":body,
                    "url":url,
                    "occurred_at":new Date(date).toISOString(),
                    "published":publishNow,
                    "timeline":category
                  }
            }).then(function (){
              setTitle("");
              setBody("");
              setUrl("");
              setSelected("all");
              setNotice(
                publishNow ? "Update published." : "Update saved as a draft."
              );
            }).catch(function (err){
              setError(err.message);
            });
          }}>
        <timeline.TimelineSelect
          label="Timeline"
          value={category}
          onChange={setCategory}
          disabled={api.busy}/>
        <label>
          Entry title
          <input
            required={true}
            maxLength={300}
            value={title}
            onChange={function (e){
                setTitle(e.target.value);
              }}/>
        </label>
        <label>
          Entry
          <textarea
            required={true}
            maxLength={5000}
            value={body}
            onChange={function (e){
                setBody(e.target.value);
              }}/>
        </label>
        <div className="st-knowledge-fields">
          <label>
            Original source URL
            <input
              required={true}
              type="url"
              value={url}
              onChange={function (e){
                  setUrl(e.target.value);
                }}/>
          </label>
          <label>
            Occurred at
            <input
              type="datetime-local"
              required={true}
              value={date}
              onChange={function (e){
                  setDate(e.target.value);
                }}/>
          </label>
        </div>
        <div className="st-cluster">
          <button
            type="submit"
            value="draft"
            className="st-secondary-button"
            disabled={api.busy}>Save update draft
          </button>
          {(row.status == "published") ? (
            <button
              type="submit"
              value="publish"
              className="st-primary-button"
              disabled={api.busy}>Publish update
            </button>) : null}
        </div>
      </form>
      {notice ? (
        <p role="status">{notice}</p>) : null}
      {error ? (
        <p role="alert">{error}</p>) : null}
      <timeline.TimelineFilters entries={entries} value={selected} onChange={setSelected}/>
      {(visible.length == 0) ? (
        <p role="status">No entries in this timeline yet.</p>) : null}
      {visible.map(function (item){
        return (
          <article key={item.id} className="st-knowledge-row">
            <div>
              <div className="st-context-tags">
                <span className="st-badge">{item.published ? "Published" : "Draft"}</span>
                <span>{timeline.timelineLabel(timeline.entryTimeline(item))}</span>
                <time dateTime={item.occurred_at}>{new Date(item.occurred_at).toLocaleDateString("en-AU")}</time>
              </div>
              <h4>{item.title}</h4>
              <p>{item.body}</p>
              <a href={item.url} target="_blank" rel="noopener noreferrer">Source ↗</a>
            </div>
            <div className="st-content-actions">
              <timeline.TimelineSelect
                label={"Timeline for " + item.title}
                value={timeline.entryTimeline(item)}
                disabled={api.busy}
                onChange={function (value){
                    setError(null);
                    api.command({
                      "op":"set_update_timeline",
                      "update_id":item.id,
                      "revision":item.revision,
                      "timeline":value
                    }).catch(function (e){
                      setError(e.message);
                    });
                  }}/>
              <button
                type="button"
                className="st-secondary-button"
                disabled={api.busy}
                onClick={function (){
                    setError(null);
                    api.command({
                      "op":"set_update_visibility",
                      "update_id":item.id,
                      "revision":item.revision,
                      "published":!item.published
                    }).catch(function (e){
                      setError(e.message);
                    });
                  }}>{item.published ? "Unpublish entry" : "Publish entry"}
              </button>
            </div>
          </article>);
      })}
    </section>);
}

// statstrade-web.feature.civic.knowledge-management/Readiness [96] 
export function Readiness({row}){
  let checks = [
    {
      "label":"Briefing",
      "ready":Boolean(row.summary && row.importance && row.uncertainty)
    },
    {"label":"Sources","ready":row.source_count > 0},
    {"label":"Categories","ready":(row.subjects || []).length > 0}
  ];
  return (
    <div
      className="st-issue-readiness"
      aria-label="Publication readiness">
      {checks.map(function (check){
        return (
          <span
            key={check.label}
            className={check.ready ? "is-ready" : "is-missing"}>{(check.ready ? "✓ " : "○ ") + check.label}
          </span>);
      })}
    </div>);
}

// statstrade-web.feature.civic.knowledge-management/IssueManager [99] 
export function IssueManager({api,areas}){
  let [editing,setEditing] = React.useState(null);
  let [creating,setCreating] = React.useState(false);
  let [query,setQuery] = React.useState("");
  let [status,setStatus] = React.useState("");
  let [hierarchy,setHierarchy] = React.useState("");
  let rows = (api.data.issues || []).filter(function (row){
    return (row.title + " " + row.summary + " " + hub.listText(row.places)).toLowerCase().includes(query.toLowerCase()) && (!status || (row.status == status)) && (!hierarchy || ((hierarchy == "root") ? !row.parent_id : Boolean(row.parent_id)));
  });
  let adapter = {
    "data":Object.assign({},api.data,{"questions":api.data.topics}),
    "busy":api.busy,
    "mutations":{
        "save_issue":{
            "mutateAsync":function (args){
                return api.command(
                  {"op":"save_issue","issue_id":args.campaign_id,"data":args.m}
                );
              }
          }
      }
  };
  let current = (api.data.issues || []).find(function (row){
    return editing && (row.id == editing.id);
  });
  return (
    <section>
      <div className="st-knowledge-heading">
        <div>
          <h2>Storylines</h2>
          <p>
            Follow a developing story through linked forecasting topics, sources and findings.
          </p>
        </div>
        <button
          className="st-primary-button"
          onClick={function (){
              setCreating(true);
              setEditing(null);
            }}>Create storyline
        </button>
      </div>
      {creating ? (
        <IssueProposal
          api={api}
          areas={areas}
          done={function (){
              setCreating(false);
            }}/>) : null}
      {editing ? (
        <section className="st-issue-workbench">
          <Readiness row={current || editing}/>
          <details className="st-knowledge-detail">
            <summary>Storyline updates</summary>
            <UpdateEditor key={editing.id} api={api} row={current || editing}/>
          </details>
          <editorial.IssueEditor
            key={editing.id}
            api={adapter}
            row={editing}
            onDone={function (){
                setEditing(null);
              }}/>
          <edition.Editor
            key={editing.id + "-editorial"}
            api={api}
            row={current || editing}/>
        </section>) : null}
      <div className="st-content-actions">
        <input
          aria-label="Search storylines"
          placeholder="Search storylines or places"
          value={query}
          onChange={function (e){
              setQuery(e.target.value);
            }}/>
        <select
          aria-label="Storyline status"
          value={status}
          onChange={function (e){
              setStatus(e.target.value);
            }}>
          <option value="">All statuses</option>
          {["proposed","draft","in_review","published","withdrawn"].map(function (s){
            return (
              <option key={s} value={s}>{s}</option>);
          })}
        </select>
        <select
          aria-label="Storyline hierarchy"
          value={hierarchy}
          onChange={function (e){
              setHierarchy(e.target.value);
            }}>
          <option value="">All storylines</option>
          <option value="root">Top-level storylines</option>
          <option value="child">Subissues</option>
        </select>
      </div>
      <div className="st-knowledge-list">
        {rows.map(function (row){
          let parent = api.data.issues.find(function (p){
            return p.id == row.parent_id;
          });
          return (
            <article key={row.id} className="st-knowledge-row">
              <div>
                <div className="st-context-tags">
                  <span>{row.status}</span>
                  <span>{row.state}</span>
                  {row.national_relevance ? (
                    <span>National relevance</span>) : null}
                </div>
                {parent ? (
                  <small>{"Part of " + parent.title}</small>) : null}
                <h3>{row.title}</h3>
                <p>{row.summary}</p>
                <div className="st-knowledge-dates">
                  <span>{row.topic_count + " topics"}</span>
                  <span>{row.source_count + " sources"}</span>
                  <span>{row.pending_source_count + " pending review"}</span>
                  <span>{hub.listText(row.places)}</span>
                </div>
                <Readiness row={row}/>
              </div>
              <div className="st-content-actions">
                <button
                  className="st-secondary-button"
                  onClick={function (){
                      setCreating(false);
                      setEditing(row);
                    }}>Edit storyline
                </button>
                {(row.status == "published") ? (
                  <a href={"/research/" + (row.shortcode || row.id)}>View storyline ↗</a>) : null}
              </div>
            </article>);
        })}
      </div>
      {(rows.length == 0) ? (
        <p className="st-muted-copy">No storylines match this view.</p>) : null}
      <small className="st-muted-copy">
        {rows.length + " shown · up to 500 most recently updated storylines"}
      </small>
    </section>);
}

// statstrade-web.feature.civic.knowledge-management/SourceReview [127] 
export function SourceReview({api,source}){
  let [note,setNote] = React.useState("");
  function review(decision){
    api.command({
      "op":"review_source",
      "source_id":source.id,
      "revision":source.revision,
      "decision":decision,
      "note":note
    }).catch(function (){
      null;
    });
  }
  let target = (source.issue_id ? api.data.issues : api.data.topics).find(function (row){
    return row.id == (source.issue_id || source.topic_id);
  });
  return (
    <article className="st-source-card">
      <div className="st-source-meta">
        <span>{source.status}</span>
        <span>{source.origin}</span>
        <span>{source.publisher}</span>
        <span>{source.votes + " helpful"}</span>
      </div>
      <h3>
        <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>
      </h3>
      <p>{source.note}</p>
      <small>
        {(source.issue_id ? "Storyline · " : "Topic · ") + ((target && target.title) || "")}
      </small>
      <label>
        Review note
        <input
          value={note}
          maxLength={2000}
          onChange={function (e){
              setNote(e.target.value);
            }}/>
      </label>
      <div className="st-content-actions">
        {!(source.status == "approved") ? (
          <button
            className="st-primary-button"
            disabled={api.busy}
            onClick={function (){
                review("approve");
              }}>Approve source
          </button>) : null}
        {(source.status == "pending") ? (
          <button
            className="st-secondary-button"
            disabled={api.busy}
            onClick={function (){
                review("reject");
              }}>Reject source
          </button>) : null}
        {(source.status == "approved") ? (
          <button
            className="st-secondary-button"
            disabled={api.busy}
            onClick={function (){
                review("remove");
              }}>Remove source
          </button>) : null}
      </div>
    </article>);
}

// statstrade-web.feature.civic.knowledge-management/SourceManager [138] 
export function SourceManager({api}){
  let [filter,setFilter] = React.useState("pending");
  let [adding,setAdding] = React.useState(false);
  let [target,setTarget] = React.useState("");
  let rows = (api.data.sources || []).filter(function (s){
    return !filter || (s.status == filter);
  });
  return (
    <section>
      <div className="st-knowledge-heading">
        <div>
          <h2>Sources</h2>
          <p>Staff selections and community submissions</p>
        </div>
        <button
          className="st-primary-button"
          onClick={function (){
              setAdding(!adding);
            }}>Add source
        </button>
      </div>
      {adding ? (
        <div className="st-civic-form">
          <label>
            Attach source to
            <select
              aria-label="Attach source to"
              value={target}
              onChange={function (e){
                  setTarget(e.target.value);
                }}>
              <option value="">Choose storyline or topic</option>
              <optgroup label="Storylines">
                {api.data.issues.map(function (row){
                  return (
                    <option key={row.id} value={"issue:" + row.id}>{row.title}</option>);
                })}
              </optgroup>
              <optgroup label="Topics">
                {api.data.topics.map(function (row){
                  return (
                    <option key={row.id} value={"topic:" + row.id}>{row.title}</option>);
                })}
              </optgroup>
            </select>
          </label>
          <sources.SourceForm
            busy={api.busy}
            staff={true}
            onCancel={function (){
                setAdding(false);
              }}
            onSave={function (values){
                if(!target){
                  return Promise.reject(new Error("Choose a storyline or topic."));
                }
                let parts = target.split(":");
                return api.command({
                  "op":"add_source",
                  "issue_id":(parts[0] == "issue") ? parts[1] : null,
                  "topic_id":(parts[0] == "topic") ? parts[1] : null,
                  "data":values
                }).then(function (){
                  setAdding(false);
                  setFilter("approved");
                });
              }}/>
        </div>) : null}
      <select
        aria-label="Source status"
        value={filter}
        onChange={function (e){
            setFilter(e.target.value);
          }}>
        <option value="">All sources</option>
        {["pending","approved","rejected","removed"].map(function (s){
          return (
            <option key={s} value={s}>{s}</option>);
        })}
      </select>
      {rows.map(function (s){
        return (
          <SourceReview key={s.id + s.revision} source={s} api={api}/>);
      })}
      {(rows.length == 0) ? (
        <p className="st-muted-copy">No sources in this view.</p>) : null}
    </section>);
}