import React from 'react'

import * as pool from '@statstrade/feature/reputation/pool-ticket.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.reputation.trade-ticket/TradeTicket [6] 
export function TradeTicket({api,question}){
  let context = React.useContext(page_api.PageContext);
  let market = api.data.market;
  let [side,setSide] = React.useState("bid");
  let [outcome,setOutcome] = React.useState("");
  let [shares,setShares] = React.useState("");
  let [price,setPrice] = React.useState("");
  let [offer,setOffer] = React.useState(null);
  let [command,setCommand] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [message,setMessage] = React.useState(null);
  let prospects = api.data.prospects || [];
  React.useEffect(function (){
    setOffer(null);
    setShares("");
    setPrice("");
    setOutcome("");
    setError(null);
    setMessage(null);
  },[question.id,context.actor]);
  function edit(setter,value){
    setter(value);
    setOffer(null);
    setError(null);
  }
  function run(mutation,input,done){
    setBusy(true);
    setError(null);
    setMessage(null);
    mutation.mutateAsync(input).then(function (result){
      done(result.data);
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function review(){
    run(api.mutations.market_quote,{
      "topic_id":question.id,
      "prospect_id":outcome || (prospects[0] && prospects[0].id),
      "side":side,
      "shares":Number(shares),
      "price":Number(price)
    },function (data){
      setOffer(data);
      setCommand(crypto.randomUUID());
    });
  }
  function submit(){
    run(api.mutations.market_order,{"quote_id":offer.id,"command_id":command},function (data){
      setOffer(null);
      setMessage(
        "Request accepted. Your units and pending requests are shown below."
      );
    });
  }
  let valid = (Number(shares) > 0) && Number.isInteger(Number(shares)) && (Number(price) > 0) && Number.isInteger(Number(price));
  let claimable = (market.holdings || []).reduce(function (sum,row){
    return sum + ((row.claim == "active") ? Number(row.payout) : 0);
  },0);
  return (
    <section
      className="st-panel st-floating-ticket"
      aria-label="Exchange units">
      <p className="st-section-label">Tally</p>
      <h2>Exchange existing units</h2>
      <p>
        {"Tally: " + pool.points(market.frozen_pool) + " points. Points move between participants when units are exchanged; the tally stays the same."}
      </p>
      {context.actor ? (
        <div>
          {(api.data.pool && api.data.pool.bank) ? (
            <p>
              {"Available points: " + pool.points(api.data.pool.bank.available)}
            </p>) : null}
          {market.can_trade ? (
            <form
              onSubmit={function (e){
                  e.preventDefault();
                  if(valid && !busy){
                    review();
                  }
                }}>
              <label>
                Request type
                <select
                  aria-label="Request type"
                  value={side}
                  onChange={function (e){
                      edit(setSide,e.target.value);
                    }}>
                  <option value="bid">Get units</option>
                  <option value="ask">Offer units</option>
                </select>
              </label>
              <label>
                Outcome
                <select
                  aria-label="Outcome"
                  value={outcome || (prospects[0] && prospects[0].id)}
                  onChange={function (e){
                      edit(setOutcome,e.target.value);
                    }}>
                  {prospects.map(function (row){
                    return (
                      <option key={row.id} value={row.id}>{row.title}</option>);
                  })}
                </select>
              </label>
              <label>
                Units
                <input
                  aria-label="Units"
                  type="number"
                  min={1}
                  max={1000000000}
                  step={1}
                  required={true}
                  value={shares}
                  onChange={function (e){
                      edit(setShares,e.target.value);
                    }}/>
              </label>
              <label>
                {(side == "bid") ? "Maximum points per unit" : "Minimum points per unit"}
                <input
                  aria-label={(side == "bid") ? "Maximum points per unit" : "Minimum points per unit"}
                  type="number"
                  min={1}
                  max={1000000}
                  step={1}
                  required={true}
                  value={price}
                  onChange={function (e){
                      edit(setPrice,e.target.value);
                    }}/>
              </label>
              <p>
                {(side == "bid") ? ("Points reserved: " + pool.points(Number(shares) * Number(price))) : "You can only offer units you have available."}
              </p>
              <button
                className="st-secondary-button"
                type="submit"
                disabled={busy || !valid}>Review request
              </button>
            </form>) : (
            <p className="st-notice">
              {market.paused ? "Exchanges are paused. You can still cancel pending requests." : "Exchanges are closed."}
            </p>)}
          {offer ? (
            <div className="st-notice" role="status">
              <p>
                {((offer.side == "bid") ? "Get " : "Offer ") + pool.points(offer.shares) + " units at a limit of " + pool.points(offer.price) + " points each."}
              </p>
              <p>
                A request may be completed in parts. Any remaining amount stays open until you cancel it or the question closes. Unused points and units become available when the request finishes or is cancelled.
              </p>
              <button
                type="button"
                className="st-primary-button"
                disabled={busy}
                onClick={submit}>Confirm request
              </button>
            </div>) : null}
          <h3>Your current units</h3>
          {((market.holdings || []).length > 0) ? (
            <table>
              <thead>
                <tr><th>Outcome</th><th>Available</th><th>Reserved</th></tr>
              </thead>
              <tbody>
                {market.holdings.map(function (row){
                  return (
                    <tr key={row.prospect_id}>
                      <td>{row.title}</td>
                      <td>{pool.points(row.shares)}</td>
                      <td>{pool.points(row.escrow)}</td>
                    </tr>);
                })}
              </tbody>
            </table>) : (
            <p>You do not hold units yet.</p>)}
          {(claimable > 0) ? (
            <button
              type="button"
              className="st-primary-button"
              disabled={busy}
              onClick={function (){
                  run(api.mutations.pool_claim,{"topic_id":question.id},function (data){
                    setMessage("Claimed " + pool.points(data.payout) + " points.");
                  });
                }}>{"Claim " + pool.points(claimable) + " points"}
            </button>) : null}
          <h3>Your pending requests</h3>
          {((market.orders || []).length > 0) ? (
            <ul className="st-market-orders">
              {market.orders.map(function (order){
                return (
                  <li key={order.id}>
                    <span>
                      {((order.side == "bid") ? "Get " : "Offer ") + order.title + " · " + pool.points(order.unfilled) + " remaining at " + pool.points(order.price) + " points"}
                    </span>
                    <button
                      className="st-secondary-button"
                      type="button"
                      disabled={busy}
                      onClick={function (){
                          run(api.mutations.market_cancel,{"order_id":order.id,"command_id":crypto.randomUUID()},function (){
                            setMessage(
                              "Request cancelled. Your remaining reserved points and units are available again."
                            );
                          });
                        }}>Cancel request
                    </button>
                  </li>);
              })}
            </ul>) : (
            <p>No pending requests.</p>)}
        </div>) : (
        <a
          className="st-primary-button"
          href={journey.signInHref("/topics/" + question.id)}>Sign in to participate
        </a>)}
      {error ? (
        <p role="alert" className="st-error">{error}</p>) : null}
      {message ? (
        <p role="status" className="st-notice">{message}</p>) : null}
    </section>);
}

// statstrade-web.feature.reputation.trade-ticket/actionLabel [71] 
export function actionLabel(action){
  return {
    "enable":"Enable scheduled stages",
    "float":"Fix tally total",
    "pause":"Pause participation",
    "resume":"Resume participation",
    "close":"Close question",
    "resolve":"Confirm result",
    "void":"Cancel question"
  }[action] || action;
}

// statstrade-web.feature.reputation.trade-ticket/MarketAdmin [74] 
export function MarketAdmin({api,question}){
  let [winner,setWinner] = React.useState("yes");
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [confirmAction,setConfirmAction] = React.useState(null);
  let pendingCommand = React.useRef(null);
  let market = api.data.market;
  React.useEffect(function (){
    pendingCommand.current = null;
    setConfirmAction(null);
    setError(null);
  },[question.id]);
  if(!(market && market.is_admin)){
    return null;
  }
  function execute(action){
    if(!(pendingCommand.current && (pendingCommand.current.action == action))){
      pendingCommand.current = {"action":action,"id":crypto.randomUUID()};
    }
    setBusy(true);
    setError(null);
    api.mutations.market_command.mutateAsync({
      "topic_id":question.id,
      "action":action,
      "command_id":pendingCommand.current.id,
      "configuration":(action == "resolve") ? {"winners":[winner]} : {}
    }).then(function (){
      pendingCommand.current = null;
      setConfirmAction(null);
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  let actions = !market.lifecycle_enabled ? ["enable"] : ((question.status == "closed") ? ["resolve","void"] : (["resolved","discarded","settled","completed"].includes(question.status) ? [] : (market.paused ? ["resume","close"] : ((null == market.frozen_pool) ? ["float","pause","close"] : ["pause","close"]))));
  return (
    <React.Fragment>
      <section
        className="st-panel st-market-admin"
        aria-label="Question administration">
        <h2>Question controls</h2>
        <p>
          Fixing the tally stops new forecasts and keeps its total unchanged. Closing cancels pending requests. When the result is confirmed, points go to participants supporting the winning outcome. Cancelling the question distributes the tally across all current units.
        </p>
        {(question.status == "closed") ? (
          <label>
            Winning outcome
            <select
              aria-label="Winning outcome"
              value={winner}
              onChange={function (e){
                  setWinner(e.target.value);
                  pendingCommand.current = null;
                  setConfirmAction(null);
                }}>
              {(api.data.prospects || []).map(function (row){
                return (
                  <option key={row.id} value={row.name || row.title.toLowerCase()}>{row.title}</option>);
              })}
            </select>
          </label>) : null}
        <div className="st-market-admin__actions">
          {actions.map(function (action){
            return (
              <button
                key={action}
                type="button"
                className="st-secondary-button"
                disabled={busy}
                onClick={function (){
                    setConfirmAction(action);
                  }}>{actionLabel(action)}
              </button>);
          })}
        </div>
        {confirmAction ? (
          <div className="st-notice" role="status">
            <p>
              {"Confirm: " + actionLabel(confirmAction) + ((confirmAction == "resolve") ? (": " + winner) : "") + " for this market."}
            </p>
            <button
              className="st-primary-button"
              type="button"
              disabled={busy}
              onClick={function (){
                  execute(confirmAction);
                }}>Confirm action
            </button>
            <button
              className="st-secondary-button"
              type="button"
              disabled={busy}
              onClick={function (){
                  setConfirmAction(null);
                }}>Keep current state
            </button>
          </div>) : null}
        {error ? (
          <p role="alert">{error}</p>) : null}
      </section>
    </React.Fragment>);
}