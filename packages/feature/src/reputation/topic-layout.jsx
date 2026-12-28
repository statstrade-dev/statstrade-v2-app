import React from 'react'

import Link from 'next/link'

import * as trade from '@statstrade/feature/reputation/trade-ticket.jsx'

import * as pool from '@statstrade/feature/reputation/pool-ticket.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as market from '@statstrade/feature/reputation/market-context.jsx'

// statstrade-web.feature.reputation.topic-layout/useQuestionRefresh [9] 
export function useQuestionRefresh(api){
  let current = React.useRef(api);
  current.current = api;
  React.useEffect(function (){
    let timer = setInterval(function (){
      if((document.visibilityState == "visible") && (current.current.owner.status == "ready") && !current.current.busy){
        Promise.resolve().then(function (){
          return current.current.refresh();
        }).catch(function (){
          return null;
        });
      }
    },15000);
    return function (){
      clearInterval(timer);
    };
  },[]);
}

// statstrade-web.feature.reputation.topic-layout/CrowdTotals [18] 
export function CrowdTotals({data}){
  let rows = (data && data.totals) || [];
  let total = rows.reduce(function (sum,row){
    return sum + Number(row.points || 0);
  },0);
  return (
    <section
      className="st-panel st-user-market-panel st-crowd-totals"
      aria-label="Crowd prediction totals">
      <header className="st-user-call-section-heading">
        <div>
          <p className="st-section-label">Crowd predictions</p>
          <h2>Where the points stand</h2>
        </div>
      </header>
      {data ? (
        <React.Fragment>
          <p className="st-crowd-totals__summary">
            <strong>{market.number(total) + " points"}</strong>
            <span>{market.number(data.entries_count) + " forecasts"}</span>
          </p>
          {(rows.length > 0) ? (
            <dl className="st-crowd-totals__outcomes">
              {rows.map(function (row){
                let percent = (total > 0) ? (100 * (Number(row.points) / total)) : null;
                return (
                  <div key={row.id}>
                    <dt>{row.title}</dt>
                    <dd>
                      <strong>{market.number(row.points) + " points"}</strong>
                      <span>
                        {(null == percent) ? "—" : (percent.toLocaleString("en-AU",{"maximumFractionDigits":1}) + "%")}
                      </span>
                    </dd>
                    <div className="st-market-pool-rail" aria-hidden={true}><span style={{"width":(percent || 0) + "%"}}/></div>
                  </div>);
              })}
            </dl>) : (
            <p className="st-muted-copy">No outcome totals recorded yet.</p>)}
          {(total == 0) ? (
            <p className="st-muted-copy">No points committed yet.</p>) : null}
          <p className="st-muted-copy">
            Percentages show the allocation of committed points, not win probabilities. Entries may include repeat participants.
          </p>
          {(Number(data.platform_points) > 0) ? (
            <p className="st-muted-copy">
              {"Includes " + market.number(data.platform_points) + " platform-funded points."}
            </p>) : null}
        </React.Fragment>) : (
        <p className="st-muted-copy">Crowd totals are not available for this topic yet.</p>)}
    </section>);
}

// statstrade-web.feature.reputation.topic-layout/useQuestionOpen [39] 
export function useQuestionOpen(question,prospects){
  let [now,setNow] = React.useState(Date.now());
  React.useEffect(function (){
    let deadline = question && ((now < Number(question.opens_at)) ? Number(question.opens_at) : Number(question.locks_at));
    if(deadline && (deadline > now)){
      let timer = setTimeout(function (){
        setNow(Date.now());
      },Math.min(2147483647,25 + (deadline - now)));
      return function (){
        clearTimeout(timer);
      };
    }
  },[
    question && question.opens_at,
    question && question.locks_at,
    now
  ]);
  let open = question && (now >= Number(question.opens_at)) && (now < Number(question.locks_at)) && ["subscription","vesting","trading"].includes(question.status) && prospects.every(function (p){
    return p.result == "pending";
  });
  return open;
}

// statstrade-web.feature.reputation.topic-layout/TopicHeader [48] 
export function TopicHeader({question,open,view}){
  return (
    <React.Fragment>
      <div className="st-topic-title">
        <h1>{question.title}</h1>
        <div className="st-user-heading__aside">
          <span
            className="st-badge"
            data-tone={open ? "success" : "neutral"}>{market.phaseLabel(question.status)}
          </span>
          {question.example ? (
            <span className="st-badge">Local example</span>) : null}
        </div>
      </div>
      <nav className="st-civic-tabs" aria-label="Question views">
        <Link
          href={"/topics/" + question.id}
          prefetch={false}
          aria-current={(view == "overview") ? "page" : null}>Overview
        </Link>
        <Link
          href={"/topics/" + question.id + "/market"}
          prefetch={false}
          aria-current={(view == "market") ? "page" : null}>Market data
        </Link>
        <Link
          href={"/topics/" + question.id + "/sources"}
          prefetch={false}
          aria-current={(view == "sources") ? "page" : null}>Sources
        </Link>
        <Link
          href={"/topics/" + question.id + "/perspectives"}
          prefetch={false}
          aria-current={(view == "perspectives") ? "page" : null}>Perspectives
        </Link>
      </nav>
    </React.Fragment>);
}

// statstrade-web.feature.reputation.topic-layout/TopicDecision [60] 
export function TopicDecision({api,question,open,showTotals}){
  let context = React.useContext(page_api.PageContext);
  let [values,setValues] = React.useState({});
  let [command,setCommand] = React.useState(crypto.randomUUID());
  let [message,setMessage] = React.useState(null);
  let [error,setError] = React.useState(null);
  let prospects = api.data.prospects || [];
  let total = prospects.reduce(function (sum,p){
    return sum + Number(values[p.id] || 0);
  },0);
  let valid = (Math.abs(total - 100) < 1.0E-4) && prospects.every(function (p){
    let value = Number(values[p.id]);
    return Number.isFinite(value) && (value >= 0) && (value <= 100);
  });
  function submit(){
    setError(null);
    setMessage(null);
    let probabilities = {};
    prospects.forEach(function (p){
      probabilities[p.id] = (Number(values[p.id] || 0) / 100);
    });
    api.mutations.submit_forecast.mutateAsync({
      "topic_id":question.id,
      "command_id":command,
      "probabilities":probabilities
    }).then(function (){
      setMessage("Forecast recorded.");
      setCommand(crypto.randomUUID());
    }).catch(function (e){
      setError(e.message);
    });
  }
  return (
    <aside
      className="st-user-call-desk__decision"
      aria-label="Your forecast">
      {showTotals ? (
        <CrowdTotals data={api.data.market_data}/>) : null}
      {error ? (
        <p role="alert" className="st-notice st-outcome-error">{error}</p>) : null}
      {api.data.pool ? (
        <div>
          {(!api.data.market || (null == api.data.market.frozen_pool) || (api.data.pool.position && api.data.pool.position.receipt)) ? (
            <pool.PoolTicket api={api} question={question} open={open}/>) : null}
          {(api.data.market && !(null == api.data.market.frozen_pool)) ? (
            <trade.TradeTicket api={api} question={question}/>) : null}
        </div>) : (
        <form
          className="st-user-trade-ticket"
          onSubmit={function (event){
              event.preventDefault();
              if(context.actor && valid && open && !api.busy){
                submit();
              }
            }}>
          <header className="st-user-call-section-heading">
            <div>
              <p className="st-section-label">Your forecast</p>
              <h2>Make your call</h2>
            </div>
          </header>
          <p className="st-user-trade-ticket__intro">
            Enter a probability for every outcome. Your probabilities must total 100%. You can revise them before the forecast closes.
          </p>
          {prospects.map(function (p){
            let change = function (event){
              let next = Object.assign({},values);
              next[p.id] = event.target.value;
              setValues(next);
              setCommand(crypto.randomUUID());
            };
            return (
              <div className="st-outcome-input" key={p.id}>
                <div>
                  <label htmlFor={"probability-" + p.id}>{p.title}</label>
                  <input
                    min="0"
                    aria-label={p.title + " probability (%)"}
                    placeholder="—"
                    disabled={!open}
                    value={values[p.id] || ""}
                    type="number"
                    max="100"
                    id={"probability-" + p.id}
                    onChange={change}
                    step="0.01"/>
                </div>
                <input
                  type="range"
                  disabled={!open}
                  min="0"
                  max="100"
                  step="1"
                  value={Number(values[p.id] || 0)}
                  onChange={change}
                  aria-label={p.title + " probability slider"}/>
              </div>);
          })}
          <div className="st-probability-total" role="status">
            <span>Total probability</span>
            <strong>{total + "%"}</strong>
          </div>
          {!open ? (
            <p className="st-notice">
              Forecasting is closed outside the opening and lock times, and after a result is recorded.
            </p>) : null}
          {context.actor ? (
            <button
              type="submit"
              className="st-primary-button"
              disabled={api.busy || !valid || !open}>{api.busy ? "Recording…" : "Record forecast"}
            </button>) : (
            <a
              className="st-primary-button"
              href={journey.signInHref(
                  ((typeof window) == "undefined") ? "/" : (window.location.pathname + window.location.search + window.location.hash)
                )}>Sign in to record your forecast
            </a>)}
          {question.example ? (
            <p className="st-muted-copy">
              Local example question. Forecast history starts empty; sample activity is not generated.
            </p>) : null}
          {message ? (
            <p role="status" className="st-notice">{message}</p>) : null}
        </form>)}
    </aside>);
}