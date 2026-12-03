import React from 'react'

import * as curves from '@statstrade/feature/reputation/curve-presets.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as market from '@statstrade/feature/reputation/market-context.jsx'

import * as layout from '@statstrade/feature/reputation/topic-layout.jsx'

// statstrade-web.feature.reputation.market-data/timeLabel [6] 
export function timeLabel(value){
  return new Date(Number(value)).toLocaleString(
    "en-AU",
    {"timeZone":"Australia/Melbourne","timeZoneName":"short"}
  );
}

// statstrade-web.feature.reputation.market-data/MarketDataPage [8] 
export function MarketDataPage(){
  let api = page_api.usePageApi("question");
  let context = React.useContext(page_api.PageContext);
  let question = api.data.question;
  let data = api.data.market_data;
  let prospects = api.data.prospects || [];
  let open = layout.useQuestionOpen(question,prospects);
  layout.useQuestionRefresh(api);
  return (
    <section
      className="st-page st-user-page st-user-call-page st-market-data-page">
      {(api.owner.status == "loading") ? (
        <loading.LoadingBar/>) : null}
      {api.error ? (
        <div className="st-notice" role="alert">
          {api.error}
          <button
            type="button"
            className="st-secondary-button"
            onClick={api.refresh}>Retry
          </button>
        </div>) : null}
      {question ? (
        <React.Fragment>
          <layout.TopicHeader question={question} open={open} view="market"/>
          <div className="st-user-call-desk">
            <div className="st-user-call-desk__context">
              {data ? (
                <React.Fragment>
                  <section
                    className="st-panel st-user-market-panel"
                    aria-label="Market snapshot">
                    <header
                      className="st-user-call-section-heading st-market-snapshot-heading"><h2>Live snapshot</h2>
                    </header>
                    <div className="st-market-data-summary">
                      <article>
                        <span>Points in tally</span>
                        <strong>{market.number(data.pool_value)}</strong>
                      </article>
                      <article>
                        <span>Forecasts</span>
                        <strong>{market.number(data.entries_count)}</strong>
                      </article>
                      <article>
                        <span>Platform-funded points</span>
                        <strong>{market.number(data.platform_points)}</strong>
                      </article>
                      <article>
                        <span>Current entry bonus</span>
                        <strong>
                          {curves.percent(
                            (api.data.market && api.data.market.bonus_rate) || data.bonus_rate
                          )}
                        </strong>
                      </article>
                    </div>
                    <p
                      className="st-muted-copy st-market-refresh-status"
                      role="status">
                      {"Updated " + timeLabel(data.server_time) + " · Refreshes every 15 seconds"}
                    </p>
                  </section>
                  <section
                    className="st-panel st-user-market-panel"
                    aria-label="Outcome tallies">
                    <header className="st-user-call-section-heading"><h2>The tally</h2></header>
                    <div className="st-market-outcome-pools">
                      {(data.totals || []).map(function (row){
                        let fraction = (Number(data.pool_value) > 0) ? (Number(row.points) / Number(data.pool_value)) : 0;
                        return (
                          <article key={row.id}>
                            <h3>{row.title}</h3>
                            <strong>{market.number(row.points) + " points"}</strong>
                            <div className="st-market-pool-rail" aria-hidden={true}><span style={{"width":(100 * fraction) + "%"}}/></div>
                          </article>);
                      })}
                    </div>
                    <p className="st-muted-copy">
                      Tally bars show committed points. They are not win probabilities.
                    </p>
                  </section>
                  <market.MarketContext market={Object.assign({},data,api.data.market || {})}/>
                  <section
                    className="st-panel st-user-market-panel"
                    aria-label="Recent forecasts">
                    <header className="st-user-call-section-heading">
                      <div>
                        <p className="st-section-label">Activity</p>
                        <h2>Recent forecasts</h2>
                      </div>
                    </header>
                    <p>
                      Platform accounts are funded and operated by Statstrade. Their entries are labelled below; other participants appear as member entries.
                    </p>
                    {((data.entries || []).length > 0) ? (
                      <div className="st-market-table-scroll">
                        <table>
                          <caption className="st-sr-only">Latest 50 recorded forecasts</caption>
                          <thead>
                            <tr>
                              <th>Time</th>
                              <th>Entry</th>
                              <th>Allocation</th>
                              <th>Points</th>
                              <th>Units</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.entries.map(function (entry){
                              return (
                                <tr key={entry.id}>
                                  <td>{timeLabel(entry.time)}</td>
                                  <td>
                                    {entry.label}
                                    {(entry.source == "platform") ? (
                                      <span className="st-badge">Platform-funded</span>) : null}
                                    {entry.refunded ? (
                                      <span className="st-badge">Refunded</span>) : null}
                                  </td>
                                  <td>
                                    {(entry.outcomes || []).map(function (leg){
                                      return leg.title + " " + market.number(leg.points) + " points";
                                    }).join(" / ")}
                                  </td>
                                  <td>{market.number(entry.points)}</td>
                                  <td>
                                    {market.number(entry.shares)}
                                    <small>
                                      {" + " + market.number(entry.bonus_shares) + " bonus included"}
                                    </small>
                                  </td>
                                </tr>);
                            })}
                          </tbody>
                        </table>
                      </div>) : (
                      <p className="st-muted-copy">No forecasts yet.</p>)}
                  </section>
                  {context.actor ? (
                    <section
                      className="st-panel st-user-market-panel"
                      aria-label="Your forecast history">
                      <header className="st-user-call-section-heading"><h2>Your forecast history</h2></header>
                      {((api.data.history || []).length == 0) ? (
                        <p className="st-muted-copy">No forecasts recorded for this question yet.</p>) : null}
                      {(api.data.history || []).map(function (revision){
                        return (
                          <article className="st-history-entry" key={revision.id}>
                            <time>{timeLabel(revision.received_at)}</time>
                            {prospects.map(function (p){
                              return (
                                <p key={p.id}>
                                  {p.title + ": " + (100 * Number(revision.probabilities[p.id])) + "%"}
                                </p>);
                            })}
                          </article>);
                      })}
                    </section>) : null}
                </React.Fragment>) : (
                <section className="st-panel st-user-market-panel">
                  <p className="st-notice">Market data is not available for this question yet.</p>
                </section>)}
            </div>
            <layout.TopicDecision api={api} question={question} open={open}/>
          </div>
        </React.Fragment>) : ((api.owner.status == "ready") ? (
        <section className="st-panel st-user-empty">
          <h1>Market unavailable</h1>
          <p>This question is unavailable or has not been published.</p>
        </section>) : null)}
    </section>);
}