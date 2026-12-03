import React from 'react'

import * as math from '@statstrade/feature/reputation/curve-math.jsx'

// statstrade-web.feature.reputation.curve-presets/percent [3] 
export function percent(value){
  return (100 * Number(value || 0)).toLocaleString("en-AU",{"maximumFractionDigits":1}) + "%";
}

// statstrade-web.feature.reputation.curve-presets/CurveChart [4] 
export function CurveChart({samples,label}){
  let peak = Math.max(0.3,(samples || []).reduce(function (max,row){
    return Math.max(max,Number(row.bonus));
  },0));
  let path = (samples || []).map(function (row,index){
    return ((index == 0) ? "M" : "L") + (600 * Number(row.progress)) + " " + (140 - (130 * (Number(row.bonus) / peak)));
  }).join(" ");
  return (
    <svg
      className="st-incentive-chart"
      viewBox="-45 -10 665 185"
      role="img"
      aria-label={label}>
      <path
        d="M0 0V140H600"
        fill="none"
        stroke="currentColor"
        opacity={0.2}/>
      <path
        d="M0 75H600"
        fill="none"
        stroke="currentColor"
        opacity={0.12}
        strokeDasharray="3 5"/>
      <text x={-8} y={10} textAnchor="end">{percent(peak)}</text>
      <text x={-8} y={144} textAnchor="end">0%</text>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={3}/>
      <text x={0} y={165}>Reward window starts</text>
      <text x={300} y={165} textAnchor="middle">Halfway</text>
      <text x={600} y={165} textAnchor="end">Reward window ends</text>
    </svg>);
}

// statstrade-web.feature.reputation.curve-presets/CurvePresetEditor [13] 
export function CurvePresetEditor({api,question,creation,onChange}){
  let market = api.data.market;
  let options = market && market.curve_options;
  let presets = (options && options.presets) || [];
  let [customInput,setCustomInput] = React.useState(math.customState(market && market.curve_definition));
  let [selected,setSelected] = React.useState((market && market.curve_preset) || "steady");
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let [message,setMessage] = React.useState(null);
  let pending = React.useRef(null);
  React.useEffect(function (){
    setSelected((market && market.curve_preset) || "steady");
    setCustomInput(math.customState(market && market.curve_definition));
    setError(null);
    setMessage(null);
    pending.current = null;
  },[
    question.id,
    market && market.curve_preset,
    JSON.stringify(market && market.curve_definition)
  ]);
  React.useEffect(function (){
    if(creation && onChange){
      let custom = math.previewCustom(customInput,(options && options.custom_limits) || {});
      onChange(
        (selected == "custom") ? (custom.error ? null : {"preset_id":"custom","custom":custom.definition}) : {"preset_id":selected}
      );
    }
  },[creation,selected,JSON.stringify(customInput)]);
  if(!(market && market.is_admin && options)){
    return null;
  }
  let custom = math.previewCustom(customInput,options.custom_limits);
  let preset = presets.find(function (row){
    return row.id == selected;
  }) || presets[0];
  if(selected == "custom"){
    preset = (custom.error ? null : {"id":"custom","label":"Custom curve","samples":custom.samples});
  }
  let saved = presets.find(function (row){
    return row.id == market.curve_preset;
  });
  function choose(id){
    setSelected(id);
    setError(null);
    setMessage(null);
    pending.current = null;
  }
  function changeCustom(key,value){
    let next = Object.assign({},customInput);
    next[key] = value;
    setCustomInput(next);
    setError(null);
    setMessage(null);
    pending.current = null;
  }
  let unchanged = (selected == "custom") ? ((market.curve_preset == "custom") && !custom.error && (math.curveKey(custom.definition) == math.curveKey(market.curve_definition))) : (market.curve_preset == selected);
  function save(){
    if(!pending.current){
      pending.current = crypto.randomUUID();
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    api.mutations.market_command.mutateAsync({
      "topic_id":question.id,
      "action":"set-curve",
      "command_id":pending.current,
      "configuration":(selected == "custom") ? {"preset_id":"custom","custom":custom.definition} : {"preset_id":selected}
    }).then(function (){
      pending.current = null;
      setMessage("Reward window curve saved.");
      api.refresh();
    }).catch(function (e){
      setError(
        e.message.includes("curve-locked") ? "An entry has been committed. This market’s curve is now locked." : e.message
      );
    }).finally(function (){
      setBusy(false);
    });
  }
  return (
    <section
      className="st-panel st-curve-settings"
      id="vesting-incentives"
      aria-label="Reward curve settings">
      <header>
        <p className="st-section-label">Crowd incentives</p>
        <h2>Choose a reward curve</h2>
      </header>
      <p>
        Choose the extra units early forecasters receive. The bonus decreases to zero by the end of the reward window.
      </p>
      <p className="st-muted-copy">
        {"Saved curve: " + ((market.curve_preset == "custom") ? "Custom curve" : ((saved && saved.label) || "Custom configuration"))}
      </p>
      <fieldset className="st-curve-presets" disabled={busy}>
        <legend className="st-sr-only">Reward curve preset</legend>
        {presets.map(function (row){
          return (
            <label
              key={row.id}
              className="st-curve-preset"
              data-selected={selected == row.id}>
              <input
                type="radio"
                name={"curve-" + question.id}
                value={row.id}
                checked={selected == row.id}
                onChange={function (){
                    choose(row.id);
                  }}/>
              <span>
                <strong>{row.label}</strong>
                <small>{"Up to " + percent(row.bonus) + " bonus units"}</small>
                <span>
                  {(row.id == "none") ? "The same number of units per point throughout the entry window." : row.description}
                </span>
              </span>
            </label>);
        })}
        <label
          className="st-curve-preset"
          data-selected={selected == "custom"}>
          <input
            type="radio"
            name={"curve-" + question.id}
            value="custom"
            checked={selected == "custom"}
            onChange={function (){
                choose("custom");
              }}/>
          <span>
            <strong>Custom curve</strong>
            <small>Choose your own settings</small>
            <span>Set the shape, maximum bonus and how quickly it declines.</span>
          </span>
        </label>
      </fieldset>
      {(selected == "custom") ? (
        <fieldset className="st-custom-curve" disabled={busy}>
          <legend>Custom curve settings</legend>
          <label>
            Curve shape
            <select
              aria-label="Curve shape"
              value={customInput.type}
              onChange={function (e){
                  changeCustom("type",e.target.value);
                }}>
              <option value="linear">Linear</option>
              <option value="power">Power</option>
              <option value="smoothstep">Smooth step</option>
              <option value="cosine">Cosine</option>
              <option value="sigmoid">S-curve</option>
            </select>
          </label>
          <label>
            Maximum bonus (%)
            <input
              type="number"
              min={0}
              max={100 * ((options.custom_limits && options.custom_limits.max_bonus) || 1)}
              step={1}
              value={customInput.bonus_percent}
              onChange={function (e){
                  changeCustom("bonus_percent",e.target.value);
                }}/>
          </label>
          {["power","smoothstep","cosine"].includes(customInput.type) ? (
            <label>
              {(customInput.type == "power") ? "Exponent" : "Timing bias"}
              <input
                type="number"
                min={0.1}
                max={10}
                step={0.1}
                value={customInput.bias}
                onChange={function (e){
                    changeCustom("bias",e.target.value);
                  }}/>
            </label>) : null}
          {["smoothstep","cosine","sigmoid"].includes(customInput.type) ? (
            <label>
              Steepness
              <input
                type="number"
                min={0.1}
                max={10}
                step={0.1}
                value={customInput.steep}
                onChange={function (e){
                    changeCustom("steep",e.target.value);
                  }}/>
            </label>) : null}
          <p className="st-muted-copy">
            {(customInput.type == "power") ? "An exponent above 1 rewards the earliest entries more strongly. Below 1 keeps the bonus higher for longer." : (["smoothstep","cosine"].includes(customInput.type) ? "Timing bias above 1 delays the decline; steepness above 1 accelerates it." : ((customInput.type == "sigmoid") ? "Higher steepness concentrates the decline around the middle of the window." : "The bonus declines evenly throughout the window."))}
          </p>
          {custom.error ? (
            <p role="alert">{custom.error}</p>) : null}
        </fieldset>) : null}
      {preset ? (
        <div
          className="st-curve-preview"
          aria-label="Selected curve preview">
          <h3>{"Preview: " + preset.label}</h3>
          <CurveChart
            samples={preset.samples}
            label={preset.label + " bonus over the reward window"}/>
          <div className="st-market-table-scroll">
            <table>
              <caption>Example: 100 points into one outcome</caption>
              <thead>
                <tr><th>Entry time</th><th>Bonus</th><th>Total units</th></tr>
              </thead>
              <tbody>
                {preset.samples.filter(function (row,index){
                  return [0,10,20].includes(index);
                }).map(function (row,index){
                  let base = Math.floor(100 / Math.max(1.0E-4,Number(market.base_price || 1)));
                  return (
                    <tr key={index}>
                      <td>
                        {["Reward window start","Halfway","Reward window end"][index]}
                      </td>
                      <td>{percent(row.bonus)}</td>
                      <td>{base + Math.floor(base * Number(row.bonus))}</td>
                    </tr>);
                })}
              </tbody>
            </table>
          </div>
          <p className="st-muted-copy">
            Units track your part of an outcome’s rewards. A bonus increases your units without adding points to the tally. Review your entry to see the exact amounts.
          </p>
        </div>) : null}
      {creation ? (
        <p className="st-muted-copy">
          This curve applies to everyone and becomes fixed when you create the topic.
        </p>) : (options.editable ? (
        <div className="st-curve-save">
          <button
            type="button"
            className="st-primary-button"
            disabled={busy || unchanged || ((selected == "custom") && custom.error)}
            onClick={save}>{busy ? "Saving…" : "Save reward curve"}
          </button>
          <small>The curve locks when the first forecast is committed.</small>
        </div>) : (
        <p className="st-notice">
          This market’s curve is locked. You can still compare options, but confirmed forecasts keep their original terms.
        </p>))}
      {error ? (
        <p role="alert">{error}</p>) : null}
      {message ? (
        <p role="status">{message}</p>) : null}
    </section>);
}

// statstrade-web.feature.reputation.curve-presets/rewardDate [79] 
export function rewardDate(value){
  return value ? new Date(Number(value)).toLocaleDateString("en-AU",{
    "day":"numeric",
    "month":"short",
    "year":"numeric",
    "timeZone":"Australia/Melbourne"
  }) : "—";
}

// statstrade-web.feature.reputation.curve-presets/RewardCurve [81] 
export function RewardCurve({market}){
  if(!market){
    return null;
  }
  return (
    <section
      className="st-panel st-user-market-panel st-reward-curve"
      id="early-rewards"
      aria-label="Early rewards">
      <header className="st-reward-curve__heading">
        <h2>Early rewards</h2>
        <strong>{percent(market.bonus_rate) + " bonus now"}</strong>
      </header>
      <div className="st-reward-curve__meta">
        <span>{market.curve_label || "Reward curve"}</span>
        <span>
          {rewardDate(market.vesting_start) + " – " + rewardDate(market.vesting_end)}
        </span>
      </div>
      {((market.curve || []).length > 1) ? (
        <CurveChart
          samples={market.curve}
          label="Early entry bonus over the reward window"/>) : (
        <p className="st-muted-copy">No reward curve configured.</p>)}
      <details className="st-reward-curve__terms">
        <summary>Reward terms</summary>
        <p>
          The curve is fixed for this topic and applies to everyone. Bonus units increase your share of an outcome’s rewards without adding points to the tally.
        </p>
        <dl>
          <div>
            <dt>Reward window starts</dt>
            <dd>{rewardDate(market.vesting_start)}</dd>
          </div>
          <div>
            <dt>Reward window ends</dt>
            <dd>{rewardDate(market.vesting_end)}</dd>
          </div>
        </dl>
      </details>
    </section>);
}