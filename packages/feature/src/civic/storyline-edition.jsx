import React from 'react'

import * as tools from '@statstrade/feature/civic/document-tools.jsx'

import * as research from '@statstrade/feature/civic/storyline-research.jsx'

import * as prose from '@statstrade/feature/civic/storyline-rich-text.jsx'

import * as hub from '@statstrade/feature/civic/knowledge-api.jsx'

// statstrade-web.feature.civic.storyline-edition/Lanes [6]
export var Lanes = [
  ["all","All milestones"],
  ["policy","Policy"],
  ["market","Market and evidence"],
  ["forecast","Forecasts and checkpoints"],
  ["general","General"]
];

// statstrade-web.feature.civic.storyline-edition/Collections [7]
export var Collections = [
  [
  "chapters",
  "Chapters",
  [
  ["title","Title"],
  ["body","Markdown prose"],
  ["timeline","Timeline lane"],
  ["chart","Chart ID"]
]
],
  [
  "sources",
  "Bibliography",
  [
  ["title","Source title"],
  ["publisher","Author or publisher"],
  ["date","Publication date"],
  ["url","URL or DOI link"],
  ["locator","Page or section"]
]
],
  [
  "events",
  "Milestones",
  [
  ["title","Milestone"],
  ["body","Evidence"],
  ["interpretation","Interpretation"],
  ["start","Start (YYYY or YYYY-MM-DD)"],
  ["end","End (optional)"],
  ["lane","Lane"],
  ["status","Status"],
  ["source","Source ID"]
]
],
  [
  "charts",
  "Charts",
  [
  ["title","Chart title"],
  ["kind","Chart type"],
  ["units","Units"],
  ["population","Geography or population"],
  ["base","Index base period"],
  ["summary","Text summary"],
  ["methodology","Methodology"],
  ["source","Source ID"]
]
]
];

// statstrade-web.feature.civic.storyline-edition/initial [12]
export function initial(){
  return {
    "question":"",
    "findings":"",
    "methodology":"",
    "limitations":"",
    "chapters":[],
    "sources":[],
    "events":[],
    "charts":[]
  };
}

// statstrade-web.feature.civic.storyline-edition/put [14]
export function put(row,key,value){
  let next = Object.assign({},row);
  next[key] = value;
  return next;
}

// statstrade-web.feature.civic.storyline-edition/link [16]
export function link(sources,id,label){
  let entry = sources.find(function (s){
    return s.id == id;
  });
  return entry ? (
    <a href={"#editorial-source-" + id}>{label || entry.title}</a>) : null;
}

// statstrade-web.feature.civic.storyline-edition/Timeline [19]
export function Timeline({events,sources,fixed}){
  let [lane,setLane] = React.useState("all");
  let selected = fixed || lane;
  let rows = events.filter(function (e){
    return e.start && ((selected == "all") || (selected == e.lane));
  }).sort(function (a,b){
    return a.start.localeCompare(b.start) || a.id.localeCompare(b.id);
  });
  function numericYear(value){
    let year = Number(value.slice(0,4));
    return year + ((value.length == 10) ? ((Date.parse(value) - Date.UTC(year,0,1)) / 31557600000) : 0);
  }
  let dated = rows.filter(function (e){
    return Number.isFinite(numericYear(e.start));
  });
  let start = dated.length && numericYear(dated[0].start);
  let finish = dated.reduce(function (last,e){
    let end = numericYear(e.end || e.start);
    return Number.isFinite(end) ? Math.max(last,end) : last;
  },start || 0);
  function position(year){
    return 100 * ((year - start) / Math.max(1,finish - start));
  }
  let [active,setActive] = React.useState("");
  React.useEffect(function (){
    if(fixed){
      return null;
    }
    function show(){
      let hash = window.location.hash.slice(1);
      if(hash.startsWith("milestone-")){
        setLane("all");
        setActive(hash.slice(10));
      }
    }
    show();
    window.addEventListener("hashchange",show);
    return function (){
      window.removeEventListener("hashchange",show);
    };
  },[fixed]);
  return (
    <section
      className="st-issue-timeline"
      aria-label="Editorial timeline">
      <h3>Timeline</h3>
      {fixed ? null : (
        <div
          className="st-timeline-filters"
          role="group"
          aria-label="Timeline lanes">
          {Lanes.map(function ([key,label]){
            return (
              <button
                key={key}
                className="st-secondary-button"
                type="button"
                aria-pressed={lane == key}
                onClick={function (){
                    setLane(key);
                  }}>{label}
              </button>);
          })}
        </div>)}
      {(rows.length == 0) ? (
        <p role="status">No milestones in this lane.</p>) : null}
      {(dated.length && !fixed) ? (
        <div
          className="st-editorial-timeline-axis"
          role="group"
          aria-label="Select a dated milestone">
          <p>{Math.floor(start) + " – " + Math.floor(finish)}</p>
          {dated.map(function (e){
            let from = position(numericYear(e.start));
            let until = position(numericYear(e.end || e.start));
            return (
              <div key={e.id} className="st-editorial-timeline-track">
                <button
                  type="button"
                  className="st-editorial-timeline-mark"
                  ariaLabel={e.start + " " + e.title}
                  aria-pressed={active == e.id}
                  style={{
                      "left":from + "%",
                      "width":((Number.isFinite(until) && Math.max(0,until - from)) || 0) + "%"
                    }}
                  onClick={function (){
                      setActive(e.id);
                    }}><span>{e.title}</span>
                </button>
              </div>);
          })}
        </div>) : null}
      <ol>
        {rows.map(function (row){
          let anchor = "milestone-" + row.id;
          return (
            <li key={row.id} id={fixed ? null : anchor}>
              <details
                open={active == row.id}
                onToggle={function (event){
                    if(event.currentTarget.open && !(active == row.id)){
                      setActive(row.id);
                    }
                  }}>
                <summary>
                  {row.start + (row.end ? (" – " + row.end) : "") + " · " + row.title + ((row.status == "scheduled") ? " · Scheduled" : "")}
                </summary>
                <p>{row.body}</p>
                {row.interpretation ? (
                  <p>{row.interpretation}</p>) : null}
                {link(sources,row.source,null)}
                {fixed ? null : (
                  <a href={"#" + anchor}>Link to milestone</a>)}
              </details>
            </li>);
        })}
      </ol>
    </section>);
}

// statstrade-web.feature.civic.storyline-edition/chartDate [65]
export function chartDate(label){
  return Date.parse(((label || "").length == 4) ? (label + "-01-01") : label);
}

// statstrade-web.feature.civic.storyline-edition/Chart [66]
export function Chart({chart,sources}){
  let points = chart.points || [];
  let values = points.map(function (p){
    return p.value;
  }).filter(Number.isFinite);
  let min = values.reduce(function (a,b){
    return Math.min(a,b);
  },0);
  let max = values.reduce(function (a,b){
    return Math.max(a,b);
  },1);
  let dates = points.map(function (p){
    return chartDate(p.label);
  });
  let start = dates[0];
  let end = dates[dates.length - 1];
  function x(i){
    return 25 + (550 * ((dates[i] - start) / ((end - start) || 1)));
  }
  function y(value){
    return 175 - (150 * ((value - min) / (max - min)));
  }
  return (
    <figure className="st-editorial-chart">
      <h4>{chart.title}</h4>
      <p>
        {chart.population + " · " + chart.units + (chart.base ? (" · Base: " + chart.base) : "")}
      </p>
      {(chart.kind == "bar") ? (
        <ul>
          {points.map(function (p,i){
            return (
              <li key={i}>
                {p.label}

                <meter min={min} max={max} value={p.value} aria-label={p.label}/>

                {p.value}
              </li>);
          })}
        </ul>) : ((Number.isFinite(start) && Number.isFinite(end)) ? (
        <svg
          viewBox="0 0 600 200"
          width="100%"
          role="img"
          aria-label={chart.summary}>
          <line
            x1={25}
            x2={575}
            y1={y(0)}
            y2={y(0)}
            stroke="currentColor"
            opacity={0.35}/>
          {points.map(function (p,i){
            if(!Number.isFinite(p.value) || !Number.isFinite(dates[i])){
              return null;
            }
            let prior = points[i - 1];
            return (
              <g key={i}>
                {(prior && Number.isFinite(prior.value) && Number.isFinite(dates[i - 1])) ? (
                  <line
                    x1={x(i - 1)}
                    y1={y(prior.value)}
                    x2={x(i)}
                    y2={y(p.value)}
                    stroke="currentColor"
                    strokeWidth={2}/>) : null}
                <circle cx={x(i)} cy={y(p.value)} r={4} fill="currentColor"/>
              </g>);
          })}
        </svg>) : null)}
      <figcaption>
        <p>{chart.summary}</p>
        <p>{chart.methodology}</p>
        {link(sources,chart.source,null)}
      </figcaption>
      <details>
        <summary>Chart data</summary>
        <table>
          <thead><tr><th>Period or category</th><th>{chart.units}</th></tr></thead>
          <tbody>
            {points.map(function (p,i){
              return (
                <tr key={i}>
                  <td>{p.label}</td>
                  <td>{Number.isFinite(p.value) ? p.value : "Unavailable"}</td>
                </tr>);
            })}
          </tbody>
        </table>
      </details>
    </figure>);
}

// statstrade-web.feature.civic.storyline-edition/Reader [89]
export function Reader({doc}){
  return (
    <section
      className="st-storyline-research"
      id="research"
      aria-label="Research editorial">
      <h2>{doc.question}</h2>
      <p>{doc.findings}</p>
      <nav className="st-civic-tabs" aria-label="Research chapters">
        {doc.chapters.map(function (item){
          return (
            <a key={item.id} href={"#chapter-" + item.id}>{item.title}</a>);
        })}
        <a href="#timeline">Timeline</a>
        <a href="#bibliography">Bibliography</a>
      </nav>
      {doc.chapters.map(function (item){
        let chart = doc.charts.find(function (c){
          return c.id == item.chart;
        });
        return (
          <section key={item.id} id={"chapter-" + item.id}>
            <h3>{item.title}</h3>
            <prose.BlockProse value={item.body} sources={doc.sources}/>
            {item.publication ? (
              <tools.Pinned doc={item.publication}/>) : null}
            {item.timeline ? (
              <Timeline
                events={doc.events}
                sources={doc.sources}
                fixed={item.timeline}/>) : null}
            {chart ? (
              <Chart chart={chart} sources={doc.sources}/>) : null}
          </section>);
      })}
      <details>
        <summary>Methodology and limitations</summary>
        <p>{doc.methodology}</p>
        <p>{doc.limitations}</p>
      </details>
      <div id="timeline"><Timeline events={doc.events} sources={doc.sources}/></div>
      <section id="bibliography">
        <h3>Bibliography</h3>
        <ol>
          {doc.sources.map(function (s){
            return (
              <li key={s.id} id={"editorial-source-" + s.id}>
                <a
                  href={research.safeLink(s.url)}
                  rel="noopener noreferrer"
                  target="_blank">{s.title}
                </a>
                <span>
                  {" · " + (s.publisher || "") + (s.date ? (" · " + s.date) : "") + (s.locator ? (" · " + s.locator) : "")}
                </span>
              </li>);
          })}
        </ol>
      </section>
    </section>);
}

// statstrade-web.feature.civic.storyline-edition/Published [108]
export function Published({issueId,fallback,section}){
  let [edition,setEdition] = React.useState(null);
  React.useEffect(function (){
    let controller = new AbortController();
    hub.rpc("web_campaign",{"campaign_id":issueId},null,controller.signal).then(function (value){
      if(!controller.signal.aborted){
        setEdition(value);
      }
    }).catch(function (){
      null;
    });
    return function (){
      controller.abort();
    };
  },[issueId]);
  return (edition && edition.document) ? ((section == "timeline") ? (
    <Timeline
      events={edition.document.events}
      sources={edition.document.sources}/>) : (
    <Reader doc={edition.document}/>)) : fallback;
}

// statstrade-web.feature.civic.storyline-edition/importDraft [117]
export function importDraft(text,doc){
  let next = Object.assign({},doc,{
    "chapters":[],
    "sources":doc.sources.slice(),
    "events":doc.events.slice()
  });
  let warnings = [];
  let chapter = null;
  function start(title){
    chapter = {"id":crypto.randomUUID(),"title":title,"body":""};
    next.chapters.push(chapter);
  }
  text.split(new RegExp("(```timeline\\n[\\s\\S]*?\\n```)","g")).forEach(function (block){
    if(block.startsWith("```timeline\n")){
      if(!chapter){
        start("Introduction");
      }
      chapter.timeline = "general";
      let rows = research.timelineRows(block);
      if(rows.length != (block.split("\n").length - 2)){
        warnings.push(
          "Some timeline rows need manual conversion. The original block is included."
        );
        chapter.body = (chapter.body + "\n" + block + "\n");
      }
      rows.forEach(function (row){
        let source = next.sources.find(function (s){
          return s.url == row.url;
        });
        if(!source && row.url){
          source = {
            "id":crypto.randomUUID(),
            "title":row.title,
            "url":row.url,
            "publisher":""
          };
          next.sources.push(source);
          warnings.push("Verify source metadata for " + row.title + ".");
        }
        next.events.push({
          "id":crypto.randomUUID(),
          "title":row.title,
          "body":row.body,
          "start":row.date,
          "lane":"general",
          "source":source && source.id,
          "status":(row.status || "").startsWith("Scheduled") ? "scheduled" : "observed"
        });
      });
    }
    else{
      block.split("\n").forEach(function (line){
        let heading = line.match(new RegExp("^#{1,2}\\s+(.+)$"));
        if(heading){
          start(heading[1]);
        }
        else{
          if(chapter || line.trim()){
            if(!chapter){
              start("Introduction");
            }
            chapter.body = (chapter.body + line + "\n");
          }
        }
      });
    }
  });
  return {"document":next,"warnings":warnings};
}

// statstrade-web.feature.civic.storyline-edition/EditorField [147]
export function EditorField({name,label,value,change,options}){
  return (
    <label>
      {label}
      {options ? (
        <select
          value={value || ""}
          onChange={function (e){
              change(e.target.value);
            }}>
          <option value="">Select</option>
          {options.map(function ([key,title]){
            return (
              <option key={key} value={key}>{title}</option>);
          })}
        </select>) : ([
        "body",
        "interpretation",
        "question",
        "findings",
        "methodology",
        "limitations",
        "summary"
      ].includes(name) ? (
        <textarea
          value={value || ""}
          onChange={function (e){
              change(e.target.value);
            }}/>) : (
        <input
          value={value || ""}
          onChange={function (e){
              change(e.target.value);
            }}/>))}
    </label>);
}

// statstrade-web.feature.civic.storyline-edition/CollectionEditor [155]
export function CollectionEditor({name,label,fields,doc,change}){
  let rows = doc[name];
  let [selected,setSelected] = React.useState("");
  let active = rows.find(function (item){
    return item.id == selected;
  }) || rows[0];
  let singular = {
    "chapters":"chapter",
    "sources":"source",
    "events":"milestone",
    "charts":"chart"
  }[name];
  function replace(id,value){
    change(rows.map(function (row){
      return (row.id == id) ? value : row;
    }));
  }
  return (
    <section className="st-edition-collection">
      <div className="st-edition-collection__toolbar">
        <h3>{label}</h3>
        <button
          type="button"
          className="st-secondary-button"
          onClick={function (){
              let id = crypto.randomUUID();
              change(rows.concat([{"id":id}]));
              setSelected(id);
            }}>{"Add " + singular}
        </button>
      </div>
      {active ? (
        <label>
          {"Select " + singular}
          <select
            value={active.id}
            onChange={function (e){
                setSelected(e.target.value);
              }}>
            {rows.map(function (item,i){
              return (
                <option key={item.id} value={item.id}>{item.title || ("Untitled " + singular + " " + (i + 1))}</option>);
            })}
          </select>
        </label>) : (
        <p className="st-muted-copy">{"Add a " + singular + " to get started."}</p>)}
      {rows.map(function (row,index){
        if(!(active && (active.id == row.id))){
          return null;
        }
        return (
          <fieldset key={row.id}>
            <legend>{row.title || ("Untitled " + singular)}</legend>
            {(name == "sources") ? (
              <small>{"Citation: [[cite:" + row.id + "|page]]"}</small>) : null}
            {fields.map(function ([key,title]){
              let options = null;
              if(key == "lane"){
                options = Lanes.slice(1);
              }
              if(key == "timeline"){
                options = Lanes;
              }
              if(key == "status"){
                options = [["observed","Observed"],["scheduled","Scheduled"]];
              }
              if(key == "kind"){
                options = [["bar","Endpoint bars"],["line","Time series"]];
              }
              if(key == "chart"){
                options = doc.charts.map(function (c){
                  return [c.id,c.title || c.id];
                });
              }
              if(key == "source"){
                options = doc.sources.map(function (s){
                  return [s.id,s.title || s.id];
                });
              }
              let changeValue = function (value){
                replace(row.id,put(row,key,value));
              };
              return ((name == "chapters") && (key == "body")) ? (
                <prose.RichText
                  key={row.id}
                  value={row.body}
                  sources={doc.sources}
                  change={changeValue}/>) : (
                <EditorField
                  key={key}
                  name={key}
                  label={title}
                  value={row[key]}
                  options={options}
                  change={changeValue}/>);
            })}
            {(name == "charts") ? (
              <label>
                Points, one per line as label | number. Leave the number empty for a gap.
                <textarea
                  value={row.input || (row.points || []).map(function (p){
                      return p.label + " | " + ((p.value == null) ? "" : p.value);
                    }).join("\n")}
                  onChange={function (e){
                      let lines = e.target.value.split("\n").filter(function (line){
                        return line.trim();
                      });
                      let points = lines.map(function (line){
                        let pair = line.split("|");
                        let value = (pair[1] || "").trim();
                        return {
                          "label":pair[0].trim(),
                          "value":(pair.length == 2) ? (value ? (Number.isFinite(Number(value)) ? Number(value) : value) : null) : "invalid"
                        };
                      });
                      replace(
                        row.id,
                        Object.assign({},row,{"input":e.target.value,"points":points})
                      );
                    }}/>
              </label>) : null}
            <div className="st-cluster">
              <button
                type="button"
                disabled={index == 0}
                onClick={function (){
                    let next = rows.slice();
                    next.splice(index,1);
                    next.splice(index - 1,0,row);
                    change(next);
                  }}>Move up
              </button>
              <button
                type="button"
                disabled={index >= (rows.length - 1)}
                onClick={function (){
                    let next = rows.slice();
                    next.splice(index,1);
                    next.splice(index + 1,0,row);
                    change(next);
                  }}>Move down
              </button>
              <button
                type="button"
                onClick={function (){
                    if(window.confirm("Remove this " + singular + " from the draft?")){
                      change(rows.filter(function (item){
                        return !(item.id == row.id);
                      }));
                    }
                  }}>{"Remove " + singular}
              </button>
            </div>
          </fieldset>);
      })}
    </section>);
}

// statstrade-web.feature.civic.storyline-edition/Editor [208]
export function Editor({row,api}){
  let [record,setRecord] = React.useState(null);
  let [doc,setDoc] = React.useState(initial());
  let [dirty,setDirty] = React.useState(false);
  let [busy,setBusy] = React.useState(false);
  let [ready,setReady] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [pending,setPending] = React.useState(null);
  let [section,setSection] = React.useState("briefing");
  function call(m,signal){
    let args = {"org_id":api.brand,"campaign_id":row.id};
    if(!(m.op == "read")){
      args.expected_revision = (m.expected_revision || null);
    }
    if(m.op == "save"){
      args.document = m.document;
    }
    return hub.rpc(
      "campaign_edition_" + ((m.op == "save") ? "save_document" : m.op),
      args,
      api.token,
      signal
    );
  }
  React.useEffect(function (){
    let controller = new AbortController();
    call({"op":"read"},controller.signal).then(function (result){
      if(!controller.signal.aborted){
        setRecord(result);
        setDoc((result && result.draft) || initial());
        setReady(true);
      }
    }).catch(function (e){
      if(!controller.signal.aborted){
        setError(e.message);
      }
    });
    return function (){
      controller.abort();
    };
  },[api.brand,api.token,row.id]);
  function update(key,value){
    setDirty(true);
    setDoc(function (current){
      return put(current,key,value);
    });
  }
  function act(op){
    if((op == "publish") && !window.confirm("Publish this reviewed editorial edition?")){
      return;
    }
    setBusy(true);
    setError(null);
    call({
      "op":op,
      "expected_revision":record && record.revision,
      "document":doc
    },null).then(function (result){
      setRecord(result);
      setDirty(false);
      setDoc(result.draft);
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function publishUpdate(){
    if(busy || !(record && record.published_revision) || (!dirty && (record.revision == record.published_revision))){
      return;
    }
    if(!window.confirm(
      "Review and publish this update? It will replace the edition readers see."
    )){
      return;
    }
    setBusy(true);
    setError(null);
    let saved = dirty ? call({
      "op":"save",
      "expected_revision":record.revision,
      "document":doc
    },null) : Promise.resolve(record);
    saved.then(function (current){
      setRecord(current);
      setDirty(false);
      setDoc(current.draft);
      return (current.revision == current.reviewed_revision) ? current : call({"op":"review","expected_revision":current.revision},null);
    }).then(function (reviewed){
      setRecord(reviewed);
      return call({"op":"publish","expected_revision":reviewed.revision},null);
    }).then(function (published){
      setRecord(published);
      setDoc(published.draft);
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function prepare(text){
    setPending(importDraft(text,doc));
  }
  let live = record && record.published_revision;
  let currentLive = live && (record.revision == live);
  let reviewed = record && (record.revision == record.reviewed_revision);
  let sections = [["briefing","Briefing"]].concat(Collections.map(function ([key,label]){
    return [key,label];
  }),[["import","Import"],["preview","Preview"]]);
  return (
    <section
      className="st-edition-workspace"
      aria-label="Research editorial workspace">
      <header className="st-edition-workspace__header">
        <div>
          <h2>Research editorial</h2>
          <p role="status">
            {busy ? "Saving or publishing…" : (dirty ? "Unsaved changes" : (!record ? "New draft" : (currentLive ? "Published edition" : (reviewed ? "Reviewed and ready to publish" : "Draft saved"))))}
          </p>
        </div>
        {ready ? (
          <div className="st-cluster st-edition-workspace__actions">
            <button
              type="button"
              className="st-secondary-button"
              disabled={busy || !dirty}
              onClick={function (){
                  act("save");
                }}>Save draft
            </button>
            {live ? (
              <button
                type="button"
                className="st-primary-button"
                disabled={busy || (!dirty && currentLive)}
                onClick={publishUpdate}>Review and publish update
              </button>) : (
              <React.Fragment>
                <button
                  type="button"
                  className="st-secondary-button"
                  disabled={busy || dirty || !record || reviewed}
                  onClick={function (){
                      act("review");
                    }}>Mark reviewed
                </button>
                <button
                  type="button"
                  className="st-primary-button"
                  disabled={busy || dirty || !reviewed}
                  onClick={function (){
                      act("publish");
                    }}>Publish edition
                </button>
              </React.Fragment>)}
          </div>) : null}
      </header>
      {error ? (
        <p role="alert" className="st-edition-error">{error}</p>) : null}
      {ready ? (
        <div className="st-edition-workspace__layout">
          <nav
            className="st-edition-workspace__nav"
            aria-label="Editorial sections">
            {sections.map(function ([key,label]){
              let rows = doc[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={section == key}
                  onClick={function (){
                      setSection(key);
                    }}>
                  <span>{label}</span>
                  {Array.isArray(rows) ? (
                    <small>{rows.length}</small>) : null}
                </button>);
            })}
          </nav>
          <fieldset
            disabled={busy}
            className="st-edition-workspace__body"
            aria-label="Editorial fields">
            {(section == "briefing") ? (
              <div className="st-edition-fields">
                <h3>Briefing</h3>
                {[
                  ["question","Research question"],
                  ["findings","Findings"],
                  ["methodology","Methodology"],
                  ["limitations","Limitations"]
                ].map(function ([key,label]){
                  return (
                    <EditorField
                      key={key}
                      name={key}
                      label={label}
                      value={doc[key]}
                      change={function (value){
                          update(key,value);
                        }}/>);
                })}
              </div>) : null}
            {Collections.map(function ([key,label,fields]){
              return (section == key) ? (
                <CollectionEditor
                  key={key}
                  name={key}
                  label={label}
                  fields={fields}
                  doc={doc}
                  change={function (value){
                      update(key,value);
                    }}/>) : null;
            })}
            {(section == "import") ? (
              <div className="st-edition-fields">
                <h3>Import research</h3>
                <label>
                  Markdown file
                  <input
                    type="file"
                    accept=".md,.markdown,.txt"
                    onChange={function (e){
                        let file = e.target.files[0];
                        if(file){
                          if(file.size > 600000){
                            setError("Choose a Markdown file under 600 KB.");
                          }
                          else{
                            file.text().then(prepare).catch(function (err){
                              setError(err.message);
                            });
                          }
                        }
                        e.target.value = "";
                      }}/>
                </label>
                {row.longform ? (
                  <button
                    type="button"
                    className="st-secondary-button"
                    onClick={function (){
                        prepare(row.longform);
                      }}>Convert existing research
                  </button>) : null}
                {pending ? (
                  <div>
                    <p>
                      {"Replace the draft chapters with " + pending.document.chapters.length + " imported chapters?"}
                    </p>
                    <ul>
                      {pending.warnings.map(function (warning,i){
                        return (
                          <li key={i}>{warning}</li>);
                      })}
                    </ul>
                    <div className="st-cluster">
                      <button
                        type="button"
                        onClick={function (){
                            setDoc(pending.document);
                            setDirty(true);
                            setPending(null);
                            setSection("chapters");
                          }}>Accept import
                      </button>
                      <button
                        type="button"
                        onClick={function (){
                            setPending(null);
                          }}>Cancel import
                      </button>
                    </div>
                  </div>) : null}
              </div>) : null}
            {(section == "preview") ? (
              <Reader doc={doc}/>) : null}
          </fieldset>
        </div>) : (error ? null : (
        <p role="status">Loading draft…</p>))}
    </section>);
}