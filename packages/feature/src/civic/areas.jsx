import React from 'react'

import * as router from 'next/router'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as today from '@statstrade/feature/civic/today.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.civic.areas/AreaCards [5] 
export function AreaCards({rows}){
  return (
    <div className="st-areas-grid">
      {rows.map(function (area){
        return (
          <a
            key={area.id}
            href={"/areas/" + encodeURIComponent(area.id)}
            className="st-panel st-area-card">
            <small>
              {(area.kind == "council") ? "Council" : ((area.kind == "territory") ? "Territory" : "State")}
            </small>
            <h2>{area.title}</h2>
            <span>Reporting, storylines & markets →</span>
          </a>);
      })}
    </div>);
}

// statstrade-web.feature.civic.areas/FollowArea [10] 
export function FollowArea({area}){
  let api = page_api.usePageApi("preferences");
  let [error,setError] = React.useState(null);
  let followed = (api.data.areas || []).includes(area.id);
  function save(){
    setError(null);
    let areas = followed ? api.data.areas.filter(function (id){
      return !(id == area.id);
    }) : (api.data.areas || []).concat([area.id]);
    api.mutations.save_preferences.mutateAsync({
      "m":{
            "home":api.data.home || null,
            "areas":areas,
            "subjects":api.data.subjects || [],
            "complete":Boolean(api.data.complete)
          }
    }).catch(function (e){
      setError(e.message);
    });
  }
  return (
    <div>
      <button
        type="button"
        className="st-secondary-button"
        disabled={api.busy || !(api.owner.status == "ready")}
        onClick={save}
        ariaPressed={followed}>{followed ? "Unfollow area" : "Follow area"}
      </button>
      {error ? (
        <p role="alert">{error}</p>) : null}
    </div>);
}

// statstrade-web.feature.civic.areas/AreasPage [21] 
export function AreasPage({detail}){
  let api = page_api.usePageApi("areas");
  let context = React.useContext(page_api.PageContext);
  let route = router.useRouter();
  let areas = api.data.areas || [];
  let area = areas.find(function (row){
    return row.id == route.query.area_id;
  });
  if(!(api.owner.status == "ready")){
    return (
      <section className="st-page"><civic.Status api={api}/></section>);
  }
  if(detail && !area){
    return (
      <section className="st-page">
        <h1>Area not found</h1>
        <a href="/areas">Browse states and councils</a>
      </section>);
  }
  let states = areas.filter(function (row){
    return ["state","territory"].includes(row.kind);
  });
  let councils = areas.filter(function (row){
    return (row.kind == "council") && (!area || (area.kind == "country") || (row.parent_id == area.id));
  });
  let parent = area && areas.find(function (row){
    return row.id == area.parent_id;
  });
  return (
    <div>
      <section className="st-page st-area-heading">
        <a href="/areas">Australia / states & councils</a>
        {parent ? (
          <a href={"/areas/" + parent.id}>{" / " + parent.title}</a>) : null}
        <h1>{detail ? area.title : "States & councils"}</h1>
        <p>
          {detail ? ((area.kind == "council") ? "Council-specific reporting, storylines and related markets." : "Reporting, storylines and markets across this area, including its councils.") : "Explore public coverage by state, territory or council. Council coverage starts with Monash and Waverley."}
        </p>
        {(detail && context.actor) ? (
          <FollowArea area={area}/>) : null}
        {(area && area.meetings_url) ? (
          <div className="st-area-sources">
            <a
              href={area.official_url}
              target="_blank"
              rel="noopener noreferrer">Official council website ↗
            </a>
            <a
              href={area.meetings_url}
              target="_blank"
              rel="noopener noreferrer">Meeting agendas & minutes ↗
            </a>
            <p>
              Official sources are linked here; documents are not automatically imported.
            </p>
          </div>) : null}
        {(!detail || (area.kind == "country")) ? (
          <AreaCards rows={states}/>) : null}
        {(councils.length > 0) ? (
          <section><h2>Councils</h2><AreaCards rows={councils}/></section>) : ((detail && !(area.kind == "council")) ? (
          <p>
            No councils are listed for this area yet. State coverage remains available below.
          </p>) : null)}
      </section>
      {detail ? (
        <today.Today area={area}/>) : null}
    </div>);
}