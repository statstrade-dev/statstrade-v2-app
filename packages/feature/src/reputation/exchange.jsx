import React from 'react'

// statstrade-web.feature.reputation.exchange/ReputationExchange [3] 
export function ReputationExchange({api,question,open,actor}){
  let options = (api.data.pool && api.data.pool.reputation_options) || [];
  let scope = React.useRef(0);
  let [selected,setSelected] = React.useState("");
  let [amount,setAmount] = React.useState("1");
  let [percent,setPercent] = React.useState(50);
  let [review,setReview] = React.useState(false);
  let [command,setCommand] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [done,setDone] = React.useState(false);
  React.useEffect(function (){
    scope.current = (scope.current + 1);
    setBusy(false);
    setSelected("");
    setAmount("1");
    setReview(false);
    setError(null);
    setDone(false);
  },[question.id,actor]);
  let award = options.find(function (row){
    return row.reward_id == selected;
  }) || options[0];
  let points = Number(amount);
  let valid = award && Number.isSafeInteger(points) && (points > 0) && (points <= Number(award.points_available));
  if(done && (options.length == 0)){
    return (
      <p role="status">
        Exchange committed. Your reputation and forecast history have been updated.
      </p>);
  }
  if(!open || !api.data.pool.can_buy || (options.length == 0)){
    return null;
  }
  return (
    <details className="st-pool-rewards">
      <summary>Use tagged reputation</summary>
      <p>
        Exchange 2 reputation points for 1 point committed to this topic. Both subject and regional tags must match. Your lifetime earned reputation stays visible.
      </p>
      <label htmlFor="reputation-award">Eligible reputation</label>
      <select
        id="reputation-award"
        value={award.reward_id}
        disabled={busy}
        onChange={function (e){
            setSelected(e.target.value);
            setReview(false);
            setDone(false);
          }}>
        {options.map(function (row){
          return (
            <option key={row.reward_id} value={row.reward_id}>
              {row.subjects.join(", ") + " · " + row.regions.join(", ") + " · " + row.reputation_available + " available"}
            </option>);
        })}
      </select>
      <label htmlFor="reputation-exchange-points">Points to commit</label>
      <input
        id="reputation-exchange-points"
        type="number"
        min={1}
        step={1}
        max={award.points_available}
        value={amount}
        disabled={busy}
        onChange={function (e){
            setAmount(e.target.value);
            setReview(false);
            setDone(false);
          }}/>
      <label htmlFor="reputation-exchange-yes">{percent + "% to Yes"}</label>
      <input
        id="reputation-exchange-yes"
        type="range"
        min={0}
        max={100}
        step={1}
        value={percent}
        disabled={busy}
        onChange={function (e){
            setPercent(Number(e.target.value));
            setReview(false);
            setDone(false);
          }}/>
      {review ? (
        <div>
          <p>
            {"Redeem " + (points * 2) + " reputation and commit " + points + " points? This exchange cannot be withdrawn after confirmation."}
          </p>
          <button
            type="button"
            className="st-secondary-button"
            disabled={busy}
            onClick={function (){
                setReview(false);
              }}>Cancel
          </button>
          <button
            type="button"
            className="st-primary-button"
            disabled={busy || api.busy || !valid}
            onClick={function (){
                let version = scope.current;
                setBusy(true);
                setError(null);
                api.mutations.reputation_exchange.mutateAsync({
                  "topic_id":question.id,
                  "reward_id":award.reward_id,
                  "points":points,
                  "yes_percent":percent,
                  "command_id":command
                }).then(function (){
                  if(version == scope.current){
                    setReview(false);
                    setDone(true);
                  }
                }).catch(function (e){
                  if(version == scope.current){
                    setError(e.message);
                  }
                }).finally(function (){
                  if(version == scope.current){
                    setBusy(false);
                  }
                });
              }}>{busy ? "Committing…" : "Exchange and commit"}
          </button>
        </div>) : (
        <button
          type="button"
          className="st-secondary-button"
          disabled={busy || api.busy || !valid}
          onClick={function (){
              setCommand(crypto.randomUUID());
              setError(null);
              setReview(true);
              setDone(false);
            }}>Review exchange
        </button>)}
      {error ? (
        <p role="alert">{error}</p>) : null}
      {done ? (
        <p role="status">
          Exchange committed. Your reputation and forecast history have been updated.
        </p>) : null}
    </details>);
}