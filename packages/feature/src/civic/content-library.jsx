import * as tools from '@statstrade/feature/civic/document-tools.jsx'

import React from 'react'

import * as edition from '@statstrade/feature/civic/storyline-edition.jsx'

import * as prose from '@statstrade/feature/civic/storyline-rich-text.jsx'

import * as hub from '@statstrade/feature/civic/knowledge-api.jsx'

// statstrade-web.feature.civic.content-library/Styles [8]
export var Styles = ".st-library{display:grid;grid-template-columns:minmax(220px,29%) minmax(0,1fr);gap:24px;margin-top:18px}.st-outline{padding:0;list-style:none}.st-outline ul{list-style:none;padding:0 0 0 14px;border-left:1px solid #b9c9c5}.st-map{overflow:auto;background:radial-gradient(#d5e3df 1px,transparent 1px) 0 0/17px 17px;padding:18px 20px 18px 0;max-height:420px}.st-map ul{display:flex;flex-direction:column;gap:10px;list-style:none;padding:0 0 0 34px}.st-map li{position:relative;display:flex;align-items:center}.st-map li:before{content:'';position:absolute;left:-17px;width:17px;border-top:1px solid #93aca6}.st-map li:after{content:'';position:absolute;left:-17px;top:-5px;bottom:-5px;border-left:1px solid #93aca6}.st-map li:first-child:after{top:50%}.st-map li:last-child:after{bottom:50%}.st-map li ul:before{content:'';position:absolute;left:196px;width:17px;border-top:1px solid #93aca6;top:50%}.st-map button{width:196px;flex:none;overflow-wrap:anywhere;background:white;border:1px solid #b9c9c5;border-radius:9px;text-align:left;color:inherit;padding:12px}.st-map button[data-kind=folder]{background:#173e3d;color:white}.st-map button[aria-current=true]{outline:2px solid #27957c}.st-library aside{border-right:1px solid #d9e2df;padding-right:16px}.st-library button,.st-library select{cursor:pointer}.st-library aside button{display:block;width:100%;text-align:left;padding:10px;background:transparent;border:0;border-radius:6px;color:inherit;overflow-wrap:anywhere}.st-library button[aria-current=true]{background:#e1f4eb}.st-library label{display:grid;gap:6px;margin:14px 0}.st-library input,.st-library textarea,.st-library select{box-sizing:border-box;padding:10px;border:1px solid #b9c9c5;border-radius:6px;width:100%;font:inherit}.st-library textarea,.st-library .st-edition-rich__body{min-height:140px;line-height:1.65}.st-library small{display:block;opacity:.7}.st-library fieldset{border:0;padding:0;min-width:0}.st-library .st-edition-rich__body{border:1px solid #b9c9c5;padding:16px}.st-library details{margin:14px 0}.st-library summary{cursor:pointer;font-weight:600}@media(max-width:680px){.st-library{grid-template-columns:1fr}.st-library aside{max-height:320px;overflow:auto}}";

// statstrade-web.feature.civic.content-library/Fields [10]
export var Fields = {
  "methodology":[["body","Methodology"]],
  "folder":[],
  "article":[
    ["body","Article"],
    ["chart","Chart ID"],
    ["timeline","Timeline lane"]
  ],
  "update":[["body","Update"],["url","Source URL"]],
  "topic":[["body","Explainer"],["context","Supporting context"]],
  "source":[
    ["publisher","Publisher"],
    ["url","Source URL"],
    ["date","Publication date"],
    ["locator","Page or section"]
  ],
  "note":[["body","Note"]],
  "chart":[
    ["summary","Interpretation"],
    ["units","Units"],
    ["methodology","Methodology"],
    ["population","Population"],
    ["source","Source ID"]
  ],
  "briefing":[
    ["importance","Why it matters"],
    ["uncertainty","Uncertainty"]
  ],
  "research":[
    ["question","Research question"],
    ["body","Research notes"],
    ["findings","Findings"],
    ["methodology","Methodology"],
    ["limitations","Limitations"]
  ],
  "timeline_entry":[
    ["body","Event"],
    ["interpretation","Interpretation"],
    ["start","Start"],
    ["end","End"],
    ["lane","Lane"],
    ["source","Source ID"]
  ]
};

// statstrade-web.feature.civic.content-library/Draft [22]
export function Draft({row,api,camp,data,busy,submit,campaigns,share,publishContext}){
  let [title,setTitle] = React.useState(row.title || "");
  let [summary,setSummary] = React.useState(row.summary || "");
  let [template,setTemplate] = React.useState(row.template);
  let [content,setContent] = React.useState(row.content);
  let [visibility,setVisibility] = React.useState(row.visibility);
  let [history,setHistory] = React.useState([]);
  let [destination,setDestination] = React.useState("");
  let [parent,setParent] = React.useState("");
  let [related,setRelated] = React.useState("");
  let [tag,setTag] = React.useState("");
  let dirty = row.version && (!(title == (row.title || "")) || !(summary == (row.summary || "")) || !(visibility == row.visibility) || !(template == row.template) || !(content == row.content));
  React.useEffect(function (){
    if(!dirty){
      return;
    }
    function warn(event){
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload",warn);
    return function (){
      window.removeEventListener("beforeunload",warn);
    };
  },[dirty]);
  let locked = row.event_id;
  let fieldKind = (row.kind == "document") ? template.key : row.kind;
  let fields = Fields[fieldKind] || [["body","Body"]];
  if(row.kind == "dataset"){
    fields = [];
  }
  if((row.kind == "topic") && !row.topic_id){
    fields = fields.concat([
      ["question","Proposed question"],
      ["rules","Proposed resolution rules"]
    ]);
  }
  let sources = data.items.filter(function (i){
    return (i.kind == "source") && i.title;
  }).map(function (i){
    return {"id":i.content.id || i.id,"title":i.title};
  });
  let places = data.placements.filter(function (p){
    return p.item_id == row.id;
  });
  let edges = data.links.filter(function (e){
    return (e.from_item_id == row.id) || (e.to_item_id == row.id);
  });
  function nameOf(id){
    let target = data.items.find(function (i){
      return i.id == id;
    });
    return (target && target.title) || id;
  }
  function review(status){
    submit([
      {
          "op":"review",
          "item":row.id,
          "status":status,
          "expected":row.version
        }
    ],row.id);
  }
  function save(){
    let m = {
      "op":row.version ? "save" : "create",
      "item":row.id,
      "expected":row.version,
      "title":title,
      "summary":summary,
      "content":content,
      "template":template
    };
    if(!row.version){
      m.placement = crypto.randomUUID();
      m.kind = row.kind;
      m.parent = (parent || null);
    }
    if(!row.version || !(visibility == row.visibility)){
      m.visibility = visibility;
    }
    submit([m],row.id);
  }
  React.useEffect(function (){
    if(!row.version){
      return;
    }
    let ctl = new AbortController();
    hub.rpc(
      "content_item_history",
      {"org_id":api.brand,"campaign_id":camp,"item":row.id},
      api.token,
      ctl.signal
    ).then(function (rows){
      if(!ctl.signal.aborted){
        setHistory(rows);
      }
    }).catch(function (){
      setHistory(null);
    });
    return function (){
      ctl.abort();
    };
  },[api.token,row.id,row.version,camp]);
  return (
    <div>
      <small>
        {row.kind + "  /  " + row.status + "  ·  " + (row.version ? ("Version " + row.version) : "New draft")}
      </small>
      {locked ? (
        <p>Linked record. Edit the original in its owning system.</p>) : (
        <fieldset disabled={busy}>
          {row.topic_id ? (
            <p>
              The official question and market rules are locked. Edits here affect the editorial draft.
            </p>) : null}
          <label>
            {row.topic_id ? "Editorial headline" : "Title"}
            <input
              value={title}
              onChange={function (e){
                  setTitle(e.target.value);
                }}/>
          </label>
          <label>
            Summary
            <textarea
              value={summary}
              onChange={function (e){
                  setSummary(e.target.value);
                }}/>
          </label>
          <tools.Tools
            row={row}
            data={data}
            content={content}
            setContent={setContent}
            template={template}
            setTemplate={setTemplate}/>
          {fields.map(function ([key,label]){
            function change(value){
              setContent(function (old){
                return edition.put(old,key,value);
              });
            }
            return (
              <div key={key}>
                {((key == "body") && (row.kind == "document")) ? (
                  <prose.RichText value={content.body} change={change} sources={sources}/>) : (
                  <edition.EditorField name={key} label={label} value={content[key]} change={change}/>)}
              </div>);
          })}
          {(!(row.kind == "folder") && (!row.version || (row.author_id == api.actor))) ? (
            <label>
              Visibility
              <select
                value={visibility}
                onChange={function (e){
                    setVisibility(e.target.value);
                  }}>
                <option value="private">Private</option>
                <option value="team">Editorial team</option>
              </select>
            </label>) : null}
          <label>
            Destination folder
            <select
              value={parent}
              onChange={function (e){
                  setParent(e.target.value);
                }}>
              <option value="">Top level</option>
              {data.placements.map(function (p){
                let folder = data.items.find(function (i){
                  return (i.id == p.item_id) && (i.kind == "folder") && !(i.id == row.id);
                });
                return folder ? (
                  <option key={p.id} value={p.id}>{folder.title}</option>) : null;
              })}
            </select>
          </label>
          <div className="st-content-actions">
            <button
              className="st-primary-button"
              disabled={!title.trim()}
              onClick={save}>Save draft
            </button>
            {(!dirty && row.version && ["draft","changes_requested"].includes(row.status)) ? (
              <button
                onClick={function (){
                    review("in_review");
                  }}>Submit saved version
              </button>) : null}
            {((row.kind == "document") && !dirty && (row.status == "approved") && (row.visibility == "team")) ? (
              <tools.Release api={api} camp={camp} row={row}/>) : null}
            {(row.topic_id && !dirty && (row.status == "approved") && (row.visibility == "team")) ? (
              <button
                disabled={!summary}
                onClick={function (){
                    publishContext(row);
                  }}>Publish approved Topic summary
              </button>) : null}
            {(!dirty && (row.status == "in_review")) ? (
              <span>
                <button
                  onClick={function (){
                      review("approved");
                    }}>Approve saved version
                </button>
                <button
                  onClick={function (){
                      review("changes_requested");
                    }}>Request changes
                </button>
              </span>) : null}
          </div>
          {places.map(function (p){
            return (
              <p key={p.id}>
                {p.kind + " · " + (p.parent_id ? nameOf(data.placements.find(function (v){
                  return v.id == p.parent_id;
                }).item_id) : "Top level") + " "}
                <button
                  onClick={function (){
                      submit([
                        {
                            "op":"move",
                            "placement":p.id,
                            "expected":p.version,
                            "position":p.position,
                            "parent":parent || null
                          }
                      ],row.id);
                    }}>Move here
                </button>
              </p>);
          })}
          {(row.version && !(row.kind == "folder")) ? (
            <button
              onClick={function (){
                  submit([
                    {
                          "op":"place",
                          "item":row.id,
                          "placement":crypto.randomUUID(),
                          "position":1000,
                          "parent":parent || null
                        }
                  ],row.id);
                }}>Also show here
            </button>) : null}
        </fieldset>)}
      {row.version ? (
        <div>
          {!(row.kind == "folder") ? (
            <details>
              <summary>Other Campaigns</summary>
              {data.appearances.map(function (a,idx){
                return (a.item == row.id) ? (
                  <p key={idx}>{a.title}</p>) : null;
              })}
              <label>
                Share the same draft
                <select
                  value={destination}
                  onChange={function (e){
                      setDestination(e.target.value);
                    }}>
                  <option value="">Choose destination</option>
                  {campaigns.map(function (c){
                    return !(c.id == camp) ? (
                      <option key={c.id} value={c.id}>{c.title}</option>) : null;
                  })}
                </select>
              </label>
              <button
                disabled={busy || !destination}
                onClick={function (){
                    share(destination,row.id);
                  }}>Add linked appearance
              </button>
            </details>) : null}
          <details>
            <summary>References and backlinks</summary>
            {edges.map(function (e){
              return (
                <p key={e.id}>
                  {nameOf(e.from_item_id) + " · " + e.kind + " → " + nameOf(e.to_item_id)}
                </p>);
            })}
            <select
              aria-label="Related content"
              value={related}
              onChange={function (e){
                  setRelated(e.target.value);
                }}>
              <option value="">Select content</option>
              {data.items.map(function (i){
                return !(i.id == row.id) ? (
                  <option value={i.id} key={i.id}>{i.title || i.kind}</option>) : null;
              })}
            </select>
            <button
              disabled={busy || !related}
              onClick={function (){
                  submit([
                    {
                        "op":"link",
                        "kind":"references",
                        "link":crypto.randomUUID(),
                        "item":row.id,
                        "other":related
                      }
                  ],row.id);
                }}>Add reference
            </button>
          </details>
          <details>
            <summary>Tags and categories</summary>
            {data.tags.map(function (t){
              let assigned = data.assignments.some(function (v){
                return (v.item_id == row.id) && (v.tag_id == t.id);
              });
              return (
                <button
                  key={t.id}
                  disabled={busy}
                  onClick={function (){
                      submit([
                        {
                                "op":assigned ? "unassign" : "assign",
                                "item":row.id,
                                "tag":t.id
                              }
                      ],row.id);
                    }}>{(assigned ? "✓ " : "") + t.name}
                </button>);
            })}
            <input
              aria-label="New tag"
              value={tag}
              onChange={function (e){
                  setTag(e.target.value);
                }}/>
            <button
              disabled={busy || !tag}
              onClick={function (){
                  let id = crypto.randomUUID();
                  submit([
                    {"op":"tag","tag":id,"kind":"tag","name":tag},
                    {"op":"assign","tag":id,"item":row.id}
                  ],row.id);
                  setTag("");
                }}>Create tag
            </button>
          </details>
          <details>
            <summary>Revision history</summary>
            {history ? history.map(function (h){
              return (
                <p key={h.version}>
                  {"Version " + h.version + " · " + h.status + " · " + new Date(h.time).toLocaleString()}
                </p>);
            }) : (
              <p>Unable to load history.</p>)}
          </details>
        </div>) : null}
    </div>);
}

// statstrade-web.feature.civic.content-library/Branches [127]
export function Branches({data,parent,picked,open,drop}){
  return (
    <ul>
      {data.placements.filter(function (p){
        return p.parent_id == parent;
      }).map(function (p){
        let i = data.items.find(function (v){
          return v.id == p.item_id;
        });
        let folder = i.kind == "folder";
        return (
          <li key={p.id}>
            <button
              draggable={true}
              data-kind={i.kind}
              aria-current={picked && (picked.id == i.id)}
              onClick={function (){
                  open(i);
                }}
              onDragStart={function (e){
                  e.dataTransfer.setData("text/plain",p.id);
                }}
              onDragOver={function (e){
                  if(folder){
                    e.preventDefault();
                  }
                }}
              onDrop={function (e){
                  if(folder){
                    e.preventDefault();
                    drop(e.dataTransfer.getData("text/plain"),p.id);
                  }
                }}>
              {i.title || i.kind}
              <small>{i.kind + " · " + i.status + " · " + i.visibility}</small>
            </button>
            {folder ? (
              <Branches
                data={data}
                parent={p.id}
                picked={picked}
                open={open}
                drop={drop}/>) : null}
          </li>);
      })}
    </ul>);
}

// statstrade-web.feature.civic.content-library/Workspace [141]
export function Workspace({api,campaign,campaigns}){
  let [mode,setMode] = React.useState(null);
  let camp = campaign.id;
  let [data,setData] = React.useState(null);
  let [error,setError] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [picked,pick] = React.useState(null);
  let [query,search] = React.useState("");
  let [kind,setKind] = React.useState("article");
  let [chosen,choose] = React.useState([]);
  let [notice,inform] = React.useState(null);
  function call(name,args,signal){
    return hub.rpc(
      name,
      Object.assign({"org_id":api.brand,"campaign_id":camp},args),
      api.token,
      signal
    );
  }
  React.useEffect(function (){
    let ctl = new AbortController();
    call("campaign_workspace",{},ctl.signal).then(function (d){
      if(!ctl.signal.aborted){
        setData(d);
      }
    }).catch(function (e){
      if(!ctl.signal.aborted){
        setError(e.message);
      }
    });
    return function (){
      ctl.abort();
    };
  },[camp,api.token]);
  function perform(request,id){
    setBusy(true);
    setError(null);
    inform(null);
    request.then(function (){
      return call("campaign_workspace",{},null);
    }).then(function (d){
      setData(d);
      pick(d.items.find(function (i){
        return i.id == id;
      }));
      choose([]);
      inform("Saved");
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function submit(ops,id){
    perform(call(
      "content_apply",
      {"request":crypto.randomUUID(),"ops":ops},
      null
    ),id);
  }
  function publishContext(item){
    if(window.confirm(
      "Publish the approved summary on the linked Topic? This updates its public context across Campaigns."
    )){
      perform(call("content_publish_context",{
        "item":item.id,
        "expected_version":item.version,
        "base":item.context_revision
      },null),item.id);
    }
  }
  function share(dest,id){
    perform(call("content_apply",{
      "campaign_id":dest,
      "request":crypto.randomUUID(),
      "ops":[
            {
                "op":"place",
                "item":id,
                "placement":crypto.randomUUID(),
                "position":1000
              }
          ]
    },null),id);
  }
  function drop(from,to){
    let p = data.placements.find(function (v){
      return v.id == from;
    });
    if(p && !busy){
      submit([
        {
              "op":"move",
              "placement":p.id,
              "position":p.position,
              "expected":p.version,
              "parent":to
            }
      ],p.item_id);
    }
  }
  let view = mode || (data && data.campaign.layout && data.campaign.layout.defaultView) || "wiki";
  function migrate(){
    perform(call("content_import",{"preview":true},null).then(function (plan){
      if(!window.confirm(
        "Import missing editorial records from " + plan.items.length + " entries and any existing edition? Imported drafts are shared with the editorial team."
      )){
        throw new Error("Import cancelled.");
      }
      return call("content_import",{"preview":false},null);
    }),null);
  }
  function prepare(){
    perform(hub.rpc(
      "campaign_edition_read",
      {"org_id":api.brand,"campaign_id":camp},
      api.token,
      null
    ).then(function (record){
      if(!window.confirm(
        "Replace the current edition draft with this research and the selected items? Published content stays unchanged."
      )){
        throw new Error("Draft preparation cancelled.");
      }
      return call("content_build_draft",{
        "research":picked.id,
        "expected_version":picked.version,
        "selected":chosen,
        "expected_revision":record && record.revision
      },null);
    }),picked.id);
  }
  function create(){
    let doc = ["article","research","briefing","update","document"].includes(kind);
    pick({
      "id":crypto.randomUUID(),
      "kind":doc ? "document" : kind,
      "template":doc ? {"key":(kind == "document") ? "article" : kind,"version":1} : {},
      "status":"draft",
      "content":{},
      "visibility":["note","research","source","dataset"].includes(kind) ? "private" : "team"
    });
  }
  return (
    <div>
      {error ? (
        <p role="alert">{error}</p>) : null}
      {notice ? (
        <p role="status">{notice}</p>) : null}
      {data ? (
        <div>
          <tools.Receive
            api={api}
            camp={camp}
            reload={function (id){
                perform(Promise.resolve(),id);
              }}/>
          <button
            onClick={function (){
                setMode("wiki");
              }}>Wiki
          </button>
          <button
            onClick={function (){
                setMode("mind_map");
              }}>Mind map
          </button>
          {(view == "mind_map") ? (
            <div className="st-map">
              <Branches
                data={data}
                parent={null}
                picked={picked}
                open={pick}
                drop={drop}/>
            </div>) : null}
          <div className="st-library">
            <aside>
              <fieldset disabled={busy}>
                <label>
                  New content
                  <select
                    value={kind}
                    onChange={function (e){
                        setKind(e.target.value);
                      }}>
                    {[
                      "document",
                      "article",
                      "topic",
                      "research",
                      "dataset",
                      "chart",
                      "folder",
                      "source",
                      "note",
                      "briefing",
                      "update",
                      "timeline_entry"
                    ].map(function (k){
                      return (
                        <option key={k} value={k}>{k}</option>);
                    })}
                  </select>
                </label>
                <button onClick={create}>+ Create draft</button>
                <button onClick={migrate}>Import existing content</button>
                <label>
                  Search drafts
                  <input
                    type="search"
                    value={query}
                    onChange={function (e){
                        search(e.target.value);
                      }}/>
                </label>
                {(!query && !(view == "mind_map")) ? (
                  <div className="st-outline">
                    <Branches
                      data={data}
                      parent={null}
                      picked={picked}
                      open={pick}
                      drop={drop}/>
                  </div>) : data.items.map(function (i){
                  let label = i.title || i.kind;
                  return (label + " " + i.kind + " " + (i.summary || "") + " " + JSON.stringify(i.content)).toLowerCase().includes(query.toLowerCase()) ? (
                    <button
                      key={i.id}
                      aria-current={picked && (i.id == picked.id)}
                      onClick={function (){
                          pick(i);
                          setError(null);
                          inform(null);
                        }}>
                      {label}
                      <small>{i.kind + " · " + i.status + " · " + i.visibility}</small>
                    </button>) : null;
                })}
              </fieldset>
            </aside>
            <main>
              {picked ? (
                <Draft
                  api={api}
                  key={picked.id + "-" + picked.version}
                  camp={camp}
                  submit={submit}
                  busy={busy}
                  campaigns={campaigns}
                  publishContext={publishContext}
                  share={share}
                  row={picked}
                  data={data}/>) : (
                <p>
                  Choose a draft or create an article, Topic or research document.
                </p>)}
              {(campaign.editorial && picked && ((picked.kind == "document") && (picked.template.key == "research")) && (picked.status == "approved") && (picked.visibility == "team")) ? (
                <details>
                  <summary>Prepare edition from approved content</summary>
                  <p>
                    Select items in reading order. Review the resulting draft in Storylines before publishing.
                  </p>
                  <tools.Pins data={data} chosen={chosen} choose={choose}/>
                  {data.items.map(function (i){
                    if((i.status == "approved") && (i.visibility == "team") && i.title && ["document","chart","source","timeline_entry"].includes(i.kind)){
                      let n = chosen.findIndex(function (v){
                        return v.item == i.id;
                      });
                      return (
                        <p key={i.id}>
                          <button
                            disabled={busy}
                            onClick={function (){
                                choose((n < 0) ? chosen.concat([{"item":i.id,"version":i.version}]) : chosen.filter(function (v){
                                  return !(v.item == i.id);
                                }));
                              }}>{((n < 0) ? "+ " : ((n + 1) + " · ")) + i.title}
                          </button>
                        </p>);
                    }
                  })}
                  <button onClick={prepare} disabled={busy || !chosen.length}>Prepare draft</button>
                </details>) : null}
            </main>
          </div>
        </div>) : (error ? null : (
        <p>Loading content…</p>))}
    </div>);
}

// statstrade-web.feature.civic.content-library/Library [228]
export function Library({api}){
  let [rows,setRows] = React.useState([]);
  let [camp,select] = React.useState("");
  let [error,setError] = React.useState(null);
  React.useEffect(function (){
    let ctl = new AbortController();
    hub.rpc("campaign_list",{"org_id":api.brand},api.token,ctl.signal).then(function (d){
      if(!ctl.signal.aborted){
        setRows(d);
      }
    }).catch(function (e){
      if(!ctl.signal.aborted){
        setError(e.message);
      }
    });
    return function (){
      ctl.abort();
    };
  },[api.brand,api.token]);
  let campaign = rows.find(function (c){
    return c.id == camp;
  });
  return (
    <section>
      <style>{Styles}</style>
      <h2>Content library</h2>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <select
        aria-label="Campaign"
        value={camp}
        onChange={function (e){
            select(e.target.value);
          }}>
        <option value="">Choose a Campaign</option>
        {rows.map(function (c){
          return (
            <option key={c.id} value={c.id}>{c.alias + " · " + c.title}</option>);
        })}
      </select>
      {campaign ? (
        <Workspace key={camp} api={api} campaign={campaign} campaigns={rows}/>) : null}
    </section>);
}