import React from 'react'

import * as curves from '@statstrade/feature/reputation/curve-presets.jsx'

// statstrade-web.feature.reputation.market-context/Phases [3] 
export var Phases = [
  {"status":"draft","label":"Draft"},
  {"status":"open","label":"Open"},
  {"status":"paused","label":"Paused"},
  {"status":"subscription","label":"Initial"},
  {"status":"vesting","label":"Early rewards"},
  {"status":"trading","label":"Tally fixed"},
  {"status":"closed","label":"Closed"},
  {"status":"resolved","label":"Resolved"},
  {"status":"settled","label":"Rewards distributed"}
];

// statstrade-web.feature.reputation.market-context/phaseLabel [4] 
export function phaseLabel(status){
  let stage = Phases.find(function (phase){
    return phase.status == status;
  });
  return (stage && stage.label) || ((status == "discarded") ? "Cancelled" : ((status == "completed") ? "Completed" : "Preparing"));
}

// statstrade-web.feature.reputation.market-context/number [7] 
export function number(value){
  return Number(value || 0).toLocaleString("en-AU",{"maximumFractionDigits":4});
}

// statstrade-web.feature.reputation.market-context/HistoryPlot [8] 
export function HistoryPlot({title,rows,units}){
  let [range,setRange] = React.useState("all");
  let cutoff = (range == "day") ? (Date.now() - 86400000) : ((range == "week") ? (Date.now() - 604800000) : 0);
  let points = (rows || []).filter(function (row){
    return Number(row.time) >= cutoff;
  }).slice().sort(function (a,b){
    return Number(a.time) - Number(b.time);
  });
  let minTime = (points.length > 0) ? Number(points[0].time) : 0;
  let maxTime = (points.length > 0) ? Number(points[points.length - 1].time) : 0;
  let low = 0;
  let high = 1;
  points.forEach(function (row){
    low = Math.min(low,Number(row.value));
    high = Math.max(high,Number(row.value));
  });
  function x(row){
    return (minTime == maxTime) ? 300 : (600 * ((Number(row.time) - minTime) / (maxTime - minTime)));
  }
  function y(row){
    return 130 - (120 * ((Number(row.value) - low) / Math.max(1,high - low)));
  }
  let path = points.map(function (row,index){
    return ((index == 0) ? "M" : "L") + x(row) + " " + y(row);
  }).join(" ");
  return (
    <section className="st-history-plot" aria-label={title}>
      <h3>{title}</h3>
      <label>
        Time range 
        <select
          aria-label={title + " time range"}
          value={range}
          onChange={function (event){
              setRange(event.target.value);
            }}>
          <option value="all">All loaded history</option>
          <option value="day">Past 24 hours</option>
          <option value="week">Past 7 days</option>
        </select>
      </label>
      {(points.length > 0) ? (
        <div>
          <p>{number(low) + "–" + number(high) + " " + units}</p>
          <svg
            viewBox="-20 -10 650 175"
            role="img"
            aria-label={title + " in " + units}>
            <path
              d="M0 0V130H600"
              fill="none"
              stroke="currentColor"
              opacity={0.25}/>
            <path d={path} fill="none" stroke="currentColor" strokeWidth={3}/>
            {points.map(function (row,index){
              return (
                <circle key={index} cx={x(row)} cy={y(row)} r={3} fill="currentColor"/>);
            })}
            <text x={0} y={155}>{new Date(minTime).toLocaleDateString("en-AU")}</text>
            <text x={600} y={155} textAnchor="end">{new Date(maxTime).toLocaleDateString("en-AU")}</text>
          </svg>
          <details>
            <summary>View history values</summary>
            <table>
              <thead><tr><th>Time</th><th>{units}</th></tr></thead>
              <tbody>
                {points.map(function (row,index){
                  return (
                    <tr key={index}>
                      <td>{new Date(Number(row.time)).toLocaleString("en-AU")}</td>
                      <td>{number(row.value)}</td>
                    </tr>);
                })}
              </tbody>
            </table>
          </details>
        </div>) : (
        <p>No recorded events in this range.</p>)}
    </section>);
}

// statstrade-web.feature.reputation.market-context/MarketContext [33] 
export function MarketContext({market}){
  if(!market){
    return null;
  }
  return (
    <React.Fragment>
      <curves.RewardCurve market={market}/>
      <section
        className="st-market-lifecycle st-panel st-market-history"
        aria-label="Market history">
        <details>
          <summary>Tally history and exchanges</summary>
          <HistoryPlot
            title="Tally history"
            rows={market.funding_history || []}
            units="total points"/>
          <p>
            Recorded forecasts until the tally was fixed. Exchanges between participants do not change this total.
          </p>
          {(market.outcomes || []).map(function (outcome){
            let rows = (market.trades || []).filter(function (trade){
              return trade.prospect_id == outcome.id;
            }).map(function (trade){
              return {"time":trade.time,"value":trade.price};
            });
            return (
              <HistoryPlot
                key={outcome.id}
                title={outcome.title + " exchange values"}
                rows={rows}
                units="points per unit"/>);
          })}
          <h3>Completed exchanges</h3>
          <p>
            Prices are points per unit. Tally totals and potential payouts are not win probabilities.
          </p>
          {((market.trades || []).length > 0) ? (
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Outcome</th>
                  <th>Units</th>
                  <th>Points / unit</th>
                </tr>
              </thead>
              <tbody>
                {market.trades.map(function (trade){
                  return (
                    <tr key={trade.id}>
                      <td>{new Date(Number(trade.time)).toLocaleString("en-AU")}</td>
                      <td>{trade.title}</td>
                      <td>{number(trade.shares)}</td>
                      <td>{number(trade.price)}</td>
                    </tr>);
                })}
              </tbody>
            </table>) : (
            <p>
              No exchanges yet. The tally total does not set a points-per-unit value.
            </p>)}
          <h3>Order book</h3>
          {((market.book || []).length > 0) ? (
            <table>
              <thead>
                <tr>
                  <th>Outcome</th>
                  <th>Side</th>
                  <th>Points / unit</th>
                  <th>Units</th>
                </tr>
              </thead>
              <tbody>
                {market.book.map(function (row,index){
                  return (
                    <tr key={index}>
                      <td>{row.title}</td>
                      <td>{(row.side == "bid") ? "Get units" : "Offer units"}</td>
                      <td>{number(row.price)}</td>
                      <td>{number(row.shares)}</td>
                    </tr>);
                })}
              </tbody>
            </table>) : (
            <p>No pending requests.</p>)}
        </details>
      </section>
    </React.Fragment>);
}