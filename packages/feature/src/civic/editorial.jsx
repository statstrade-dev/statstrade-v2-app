import React from 'react'

import * as research from '@statstrade/feature/civic/storyline-research.jsx'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.civic.editorial/IssueEditor [3] 
export function IssueEditor({api,row,onDone}){
  let [values,setValues] = React.useState({
    "questions":row.questions || [],
    "perspectives":row.perspectives || [],
    "sources":(row.sources || []).map(function (s){
        return s.url;
      }).join("\n"),
    "regions":row.regions || ["national"],
    "state":row.state || "ongoing",
    "title":row.title,
    "summary":row.summary || "",
    "longform":row.longform || "",
    "priority":row.priority || 100,
    "status":row.status || "draft",
    "parent_id":row.parent_id || "",
    "uncertainty":row.uncertainty || "",
    "related_issue_ids":row.related_issue_ids || [],
    "subjects":row.subjects || [],
    "places":(row.places || []).join(", "),
    "national_relevance":true == row.national_relevance,
    "publication_ids":row.publication_ids || [],
    "importance":row.importance || ""
  });
  let [error,setError] = React.useState(null);
  let catalogue = page_api.usePageApi("areas");
  let regions = catalogue.data.areas || civic.Regions;
  let categoryOptions = (api.data.categories || []).slice();
  values.subjects.forEach(function (name){
    if(!categoryOptions.some(function (category){
      return category.name == name;
    })){
      categoryOptions.push({"name":name,"archived":true});
    }
  });
  function field(key,value){
    setValues(function (old){
      let next = Object.assign({},old);
      next[key] = value;
      return next;
    });
  }
  function toggle(key,id,checked){
    let list = values[key] || [];
    field(key,checked ? list.concat([id]) : list.filter(function (v){
      return !(id == v);
    }));
  }
  function perspective(index,key,value){
    let list = values.perspectives.map(function (item,i){
      let copy = Object.assign({},item);
      if(i == index){
        copy[key] = value;
      }
      return copy;
    });
    field("perspectives",list);
  }
  function linkQuestion(id,checked){
    let list = values.questions.filter(function (item){
      return !(item.id == id);
    });
    field(
      "questions",
      checked ? list.concat([{"id":id,"primary":false}]) : list
    );
  }
  function primaryQuestion(id,checked){
    field("questions",values.questions.map(function (item){
      return (item.id == id) ? Object.assign({},item,{"primary":checked}) : item;
    }));
  }
  function questionRegions(id,regions){
    field("questions",values.questions.map(function (item){
      return (item.id == id) ? Object.assign({},item,{"regions":regions}) : item;
    }));
  }
  return (
    <form
      className="st-civic-form"
      onSubmit={function (event){
          event.preventDefault();
          setError(null);
          if((values.status == "published") && !(row.status == "published") && !window.confirm("Publish this storyline to the public site?")){
            return;
          }
          let m = Object.assign({},values,{
            "knowledge_revision":row.knowledge_revision,
            "places":values.places.split(",").map(function (v){
                      return v.trim();
                    }).filter(Boolean),
            "expected_revision":row.revision,
            "priority":Number(values.priority),
            "subjects":values.subjects,
            "sources":values.sources.split("\n").map(function (s){
                      let url = s.trim();
                      return (row.sources || []).find(function (old){
                        return old.url == url;
                      }) || {"url":url};
                    }).filter(function (s){
                      return s.url;
                    })
          });
          api.mutations.save_issue.mutateAsync({"campaign_id":row.id,"m":m}).then(onDone).catch(function (e){
            setError(e.message);
          });
        }}>
      <h2>{"Edit storyline: " + row.title}</h2>
      <label>
        Storyline title
        <input
          required={true}
          maxLength={300}
          value={values.title}
          onChange={function (e){
              field("title",e.target.value);
            }}/>
      </label>
      {[
        {"key":"summary","label":"What’s happening"},
        {"key":"importance","label":"Why it matters"},
        {"key":"uncertainty","label":"What remains uncertain"}
      ].map(function (f){
        return (
          <label key={f.key}>
            {f.label}
            <textarea
              aria-label={f.label}
              required={["published","in_review"].includes(values.status)}
              maxLength={5000}
              value={values[f.key]}
              onChange={function (e){
                  field(f.key,e.target.value);
                }}/>
          </label>);
      })}
      <fieldset>
        <legend>Categories</legend>
        {categoryOptions.map(function (category){
          let selected = values.subjects.includes(category.name);
          return (selected || !category.archived) ? (
            <label key={category.name}>
              <input
                type="checkbox"
                checked={selected}
                onChange={function (e){
                    let names = values.subjects;
                    let next = e.target.checked ? names.concat([category.name]) : names.filter(function (name){
                      return !(name == category.name);
                    });
                    field("subjects",next);
                  }}/>
              {category.name}
            </label>) : null;
        })}
      </fieldset>
      <label>
        Affected regions
        <select
          multiple={true}
          aria-label="Affected regions"
          value={values.regions}
          onChange={function (e){
              field("regions",Array.from(e.target.selectedOptions).map(function (o){
                return o.value;
              }));
            }}>
          {regions.map(function (region){
            return (
              <option key={region.id} value={region.id}>{region.title}</option>);
          })}
        </select>
      </label>
      <label>
        Affected places
        <input
          placeholder="Bondi, Sydney"
          maxLength={2000}
          value={values.places}
          onChange={function (e){
              field("places",e.target.value);
            }}/>
      </label>
      <label className="st-knowledge-check">
        <input
          type="checkbox"
          checked={values.national_relevance}
          onChange={function (e){
              field("national_relevance",e.target.checked);
            }}/>
        National relevance
      </label>
      <div className="st-knowledge-fields">
        <label>
          Parent storyline
          <select
            aria-label="Parent storyline"
            value={values.parent_id}
            onChange={function (e){
                field("parent_id",e.target.value);
              }}>
            <option value="">No parent · top-level storyline</option>
            {(api.data.issues || []).filter(function (i){
              return !(i.id == row.id);
            }).map(function (i){
              return (
                <option key={i.id} value={i.id}>{i.title}</option>);
            })}
          </select>
        </label>
        <label>
          Storyline state
          <select
            aria-label="Storyline state"
            value={values.state}
            onChange={function (e){
                field("state",e.target.value);
              }}>
            <option value="ongoing">Ongoing</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
      </div>
      <label>
        Related storylines
        <select
          multiple={true}
          aria-label="Related storylines"
          value={values.related_issue_ids}
          onChange={function (e){
              field("related_issue_ids",Array.from(e.target.selectedOptions).map(function (o){
                return o.value;
              }));
            }}>
          {(api.data.issues || []).filter(function (i){
            return !(i.id == row.id);
          }).map(function (i){
            return (
              <option key={i.id} value={i.id}>{i.title}</option>);
          })}
        </select>
      </label>
      <research.ResearchEditor
        value={values.longform}
        onChange={function (text){
            field("longform",text);
          }}/>
      <label>
        Briefing sources (one URL per line)
        <textarea
          value={values.sources}
          onChange={function (e){
              field("sources",e.target.value);
            }}/>
      </label>
      <details className="st-knowledge-detail">
        <summary>Selected perspectives</summary>
        <fieldset>
          {values.perspectives.map(function (voice,index){
            return (
              <section className="st-civic-editor-perspective" key={index}>
                <label>
                  Attribution
                  <input
                    required={true}
                    value={voice.attribution}
                    onChange={function (e){
                        perspective(index,"attribution",e.target.value);
                      }}/>
                </label>
                <label>
                  Perspective
                  <textarea
                    required={true}
                    value={voice.argument}
                    onChange={function (e){
                        perspective(index,"argument",e.target.value);
                      }}/>
                </label>
                <label>
                  Original source
                  <input
                    type="url"
                    required={true}
                    value={voice.url}
                    onChange={function (e){
                        perspective(index,"url",e.target.value);
                      }}/>
                </label>
                <button
                  type="button"
                  className="st-secondary-button"
                  onClick={function (){
                      field("perspectives",values.perspectives.filter(function (item,i){
                        return !(i == index);
                      }));
                    }}>Remove perspective
                </button>
              </section>);
          })}
          <button
            type="button"
            className="st-secondary-button"
            onClick={function (){
                field(
                  "perspectives",
                  values.perspectives.concat([{"attribution":"","argument":"","url":""}])
                );
              }}>Add perspective
          </button>
        </fieldset>
      </details>
      <details className="st-knowledge-detail">
        <summary>Linked topics</summary>
        <p>
          Topics provide the forecasting questions and evidence for this Storyline.
        </p>
        <fieldset>
          <legend className="st-sr-only">Related topics</legend>
          {(api.data.questions || []).map(function (q){
            let linked = values.questions.find(function (item){
              return item.id == q.id;
            });
            return (
              <div className="st-civic-editor-question" key={q.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(linked)}
                    onChange={function (e){
                        linkQuestion(q.id,e.target.checked);
                      }}/>
                  {q.title}
                </label>
                {linked ? (
                  <label>
                    <input
                      type="checkbox"
                      checked={linked.primary}
                      onChange={function (e){
                          primaryQuestion(q.id,e.target.checked);
                        }}/>
                    Primary storyline for this topic
                  </label>) : null}
                {linked ? (
                  <label>
                    Topic regions (empty inherits storyline coverage)
                    <select
                      aria-label={"Topic regions for " + q.title}
                      multiple={true}
                      value={linked.regions || []}
                      onChange={function (e){
                          questionRegions(q.id,Array.from(e.target.selectedOptions).map(function (option){
                            return option.value;
                          }));
                        }}>
                      {regions.map(function (region){
                        return (
                          <option key={region.id} value={region.id}>{region.title}</option>);
                      })}
                    </select>
                  </label>) : null}
              </div>);
          })}
        </fieldset>
      </details>
      <details className="st-knowledge-detail">
        <summary>Published reporting and perspectives</summary>
        <p>
          Linked publications appear in Perspectives for the public Topics connected to this Storyline.
        </p>
        <fieldset>
          <legend className="st-sr-only">Published reporting</legend>
          {(api.data.articles || []).map(function (article){
            return (
              <label key={article.id}>
                <input
                  type="checkbox"
                  checked={values.publication_ids.includes(article.id)}
                  onChange={function (e){
                      toggle("publication_ids",article.id,e.target.checked);
                    }}/>
                {article.headline}
              </label>);
          })}
        </fieldset>
      </details>
      <div className="st-civic-filter-grid">
        <label>
          Publication status
          <select
            aria-label="Publication status"
            value={values.status}
            onChange={function (e){
                field("status",e.target.value);
              }}>
            <option value="draft">Draft</option>
            <option value="proposed">Proposed</option>
            <option value="in_review">In review</option>
            <option value="published">Published</option>
            <option value="withdrawn">Archived</option>
          </select>
        </label>
        <label>
          Editorial order (lower appears first)
          <input
            type="number"
            value={values.priority}
            onChange={function (e){
                field("priority",e.target.value);
              }}/>
        </label>
      </div>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-cluster">
        <button className="st-primary-button" disabled={api.busy}>Save storyline</button>
        <button
          type="button"
          className="st-secondary-button"
          onClick={onDone}>Cancel
        </button>
      </div>
    </form>);
}

// statstrade-web.feature.civic.editorial/ReviewCard [72] 
export function ReviewCard({entry,api,report,published}){
  let [note,setNote] = React.useState("");
  let [error,setError] = React.useState(null);
  function review(decision){
    api.mutations.review_reasoning.mutateAsync({
      "m":{
            "id":entry.id,
            "revision_id":entry.revision_id,
            "report_id":entry.report_id,
            "decision":decision,
            "note":note
          }
    }).catch(function (e){
      setError(e.message);
    });
  }
  return (
    <article className="st-civic-reasoning">
      <p className="st-kicker">
        {report ? "Reported contribution" : (published ? "Published reasoning" : "Pending review")}
      </p>
      {entry.handle ? (
        <h3>{entry.handle}</h3>) : null}
      {entry.reason ? (
        <p><strong>Report: </strong>{entry.reason}</p>) : null}
      <p>{entry.content.argument}</p>
      <p>
        <strong>What this changes: </strong>
        {entry.content.implication}
      </p>
      <civic.Sources rows={entry.content.sources}/>
      {entry.parent_id ? (
        <p>Response to an approved contribution</p>) : null}
      <label>
        Review note
        <textarea
          value={note}
          maxLength={2000}
          onChange={function (e){
              setNote(e.target.value);
            }}/>
      </label>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-cluster">
        {(report || published) ? null : (
          <React.Fragment>
            <button
              className="st-primary-button"
              disabled={api.busy}
              onClick={function (){
                  review("approve");
                }}>Approve
            </button>
            <button
              className="st-secondary-button"
              disabled={api.busy}
              onClick={function (){
                  review("reject");
                }}>Reject
            </button>
          </React.Fragment>)}
        {report ? (
          <button
            className="st-secondary-button"
            disabled={api.busy}
            onClick={function (){
                review("dismiss-report");
              }}>Dismiss report
          </button>) : null}
        {(report || published) ? (
          <button
            className="st-secondary-button"
            disabled={api.busy}
            onClick={function (){
                review("remove");
              }}>Remove contribution
          </button>) : null}
      </div>
    </article>);
}

// statstrade-web.feature.civic.editorial/Editorial [87] 
export function Editorial(){
  let api = page_api.usePageApi("editorial");
  let [editing,setEditing] = React.useState(null);
  return (
    <section className="st-page st-civic-page">
      <header className="st-civic-heading">
        <p className="st-kicker">Staff workspace</p>
        <h2>Community moderation</h2>
        <p>
          Review community reasoning and reports before they reach the public.
        </p>
      </header>
      <civic.Status api={api}/>
      {(api.owner.status == "ready") ? (
        <div>
          {editing ? (
            <IssueEditor
              api={api}
              row={editing}
              onDone={function (){
                  setEditing(null);
                }}/>) : null}
          <section className="st-civic-section">
            <h2>Pending reasoning</h2>
            {(api.data.pending || []).map(function (entry){
              return (
                <ReviewCard key={entry.revision_id} entry={entry} api={api}/>);
            })}
            {((api.data.pending || []).length == 0) ? (
              <p>No submissions awaiting review.</p>) : null}
          </section>
          <section className="st-civic-section">
            <h2>Reports</h2>
            {(api.data.reports || []).map(function (entry){
              return (
                <ReviewCard key={entry.report_id} entry={entry} api={api} report={true}/>);
            })}
          </section>
          <section className="st-civic-section">
            <h2>Published community reasoning</h2>
            {(api.data.published || []).map(function (entry){
              return (
                <ReviewCard key={entry.id} entry={entry} api={api} published={true}/>);
            })}
          </section>
          <details className="st-civic-section">
            <summary>Editorial audit history</summary>
            {(api.data.audit || []).map(function (event){
              return (
                <p key={event.id}>
                  {event.action + " · " + event.subject_id + " · " + event.created_at}
                </p>);
            })}
          </details>
          <civic.Pagination api={api}/>
        </div>) : null}
    </section>);
}