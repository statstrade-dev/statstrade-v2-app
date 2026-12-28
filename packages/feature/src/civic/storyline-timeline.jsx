import React from 'react'

// statstrade-web.feature.civic.storyline-timeline/TIMELINES [4] 
export var TIMELINES = [
  {"id":"policy","title":"Policy"},
  {"id":"market","title":"Market"},
  {"id":"forecast","title":"Forecasts"},
  {"id":"general","title":"General"}
];

// statstrade-web.feature.civic.storyline-timeline/entryTimeline [5] 
export function entryTimeline(item){
  return TIMELINES.some(function (t){
    return t.id == item.timeline;
  }) ? item.timeline : "general";
}

// statstrade-web.feature.civic.storyline-timeline/timelineLabel [7] 
export function timelineLabel(value){
  let found = TIMELINES.find(function (t){
    return t.id == value;
  });
  return found ? found.title : "General";
}

// statstrade-web.feature.civic.storyline-timeline/visibleEntries [10] 
export function visibleEntries(entries,selected){
  return (entries || []).filter(function (item){
    return (selected == "all") || (entryTimeline(item) == selected);
  }).sort(function (a,b){
    let difference = (Date.parse(b.occurred_at) || 0) - (Date.parse(a.occurred_at) || 0);
    return difference || String(a.id || "").localeCompare(String(b.id || ""));
  });
}

// statstrade-web.feature.civic.storyline-timeline/TimelineSelect [16] 
export function TimelineSelect({label,value,onChange,disabled}){
  return (
    <label>
      {label}
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={function (e){
            onChange(e.target.value);
          }}>
        {TIMELINES.map(function (t){
          return (
            <option key={t.id} value={t.id}>{t.title}</option>);
        })}
      </select>
    </label>);
}

// statstrade-web.feature.civic.storyline-timeline/TimelineFilters [19] 
export function TimelineFilters({entries,value,onChange}){
  let choices = [{"id":"all","title":"All timelines"}].concat(TIMELINES);
  return (
    <div
      className="st-timeline-filters"
      role="group"
      aria-label="Filter storyline timelines">
      {choices.map(function (choice){
        let count = visibleEntries(entries,choice.id).length;
        return (
          <button
            type="button"
            key={choice.id}
            className="st-secondary-button"
            aria-pressed={value == choice.id}
            onClick={function (){
                onChange(choice.id);
              }}>{choice.title + " (" + count + ")"}
          </button>);
      })}
    </div>);
}

// statstrade-web.feature.civic.storyline-timeline/StorylineTimeline [25] 
export function StorylineTimeline({entries}){
  let [selected,setSelected] = React.useState("all");
  let visible = visibleEntries(entries,selected);
  return (
    <section
      className="st-issue-timeline"
      aria-label="Storyline timelines">
      <h3>Storyline timelines</h3>
      <p className="st-muted-copy">
        Follow policy, market evidence and forecasts together, or choose a timeline. Newest entries appear first.
      </p>
      <TimelineFilters entries={entries} value={selected} onChange={setSelected}/>
      {(visible.length == 0) ? (
        <p role="status">No published entries in this timeline yet.</p>) : (
        <ol>
          {visible.map(function (item){
            return (
              <li key={item.id}>
                <div className="st-context-tags">
                  <span>{timelineLabel(entryTimeline(item))}</span>
                  <time dateTime={item.occurred_at}>{new Date(item.occurred_at).toLocaleDateString("en-AU")}</time>
                </div>
                <h4>{item.title}</h4>
                <p>{item.body}</p>
                <a href={item.url} target="_blank" rel="noopener noreferrer">Source ↗</a>
              </li>);
          })}
        </ol>)}
    </section>);
}