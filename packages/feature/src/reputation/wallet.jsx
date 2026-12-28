import Link from 'next/link'

import React from 'react'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.reputation.wallet/styles [6] 
export var styles = "\n.st-wallet{max-width:1120px;margin:auto;padding:24px 24px 64px;font-family:var(--st-font-data,Arial,sans-serif);font-size:14px;color:#153e3b}.st-wallet *{box-sizing:border-box}.st-wallet h1{font-family:var(--st-font-display,Georgia,serif);font-size:36px;font-weight:500;letter-spacing:-.8px;margin:6px 0 10px}.st-wallet h2{font-size:18px;margin:0 0 12px}.st-wallet h3{font-size:14px;margin:0}.st-wallet p{line-height:1.6;margin:8px 0}.st-wallet .sw-muted{color:#5b6e6b;font-size:12px}.sw-eyebrow{font-size:10px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600}.sw-heading,.sw-row{display:flex;align-items:center;justify-content:space-between;gap:16px}.sw-heading{margin-bottom:25px}.sw-grid{display:grid;grid-template-columns:1.15fr 1fr;gap:18px}.sw-panel{border:1px solid #d9e4df;border-radius:12px;padding:24px;background:#fff;min-width:0}.sw-bank{background:#123f3a;color:#f7faf6;border-color:#123f3a}.sw-bank .sw-muted{color:#c0d4ca}.sw-big{display:block;font-size:48px;font-weight:500;letter-spacing:-2px;line-height:1.2;margin:14px 0 0;font-variant-numeric:tabular-nums}.sw-bank .sw-big{color:#d1edb7}.sw-substats{display:flex;gap:30px;padding-top:20px;margin-top:20px;border-top:1px solid #ffffff30}.sw-substats strong{display:block;font-size:20px;font-weight:500}.sw-meter{height:5px;background:#ffffff24;border-radius:4px;overflow:hidden;margin:20px 0 8px}.sw-meter span{display:block;height:100%;background:#c6e9ab}.sw-repstats{display:flex;gap:30px;margin-top:22px;padding-top:18px;border-top:1px solid #e4ebe5}.sw-repstats strong{display:block;font-size:21px}.sw-section{margin-top:26px}.sw-tabs{display:flex;gap:5px;flex-wrap:wrap}.sw-tabs button{border:1px solid #d9e4df;border-radius:20px;padding:7px 13px;font:inherit;font-size:12px;background:transparent;color:inherit;cursor:pointer}.sw-tabs button[aria-pressed=true]{background:#123f3a;color:#fff;border-color:#123f3a}.st-wallet a{color:inherit;text-underline-offset:3px}.sw-note{background:#f0f5ed;border:1px solid #dfe8d8;border-radius:10px;padding:18px 22px}.sw-note .sw-ratio{font-size:26px;white-space:nowrap}.sw-note p{max-width:700px;font-size:13px}.sw-table{overflow-x:auto;margin-top:16px}.sw-table table{width:100%;border-collapse:collapse;text-align:left;font-size:13px}.sw-table th{color:#647770;font-size:11px;font-weight:500;padding:10px 12px;border-bottom:1px solid #d9e4df;white-space:nowrap}.sw-table td{padding:14px 12px;border-bottom:1px solid #e8eee9;vertical-align:top;font-variant-numeric:tabular-nums}.sw-table td:first-child{font-weight:500}.sw-table th:not(:first-child),.sw-table td:not(:first-child){text-align:right}.sw-table small{display:block;color:#647770;font-size:10px;margin-top:3px;font-weight:400}.sw-list{list-style:none;margin:16px 0 0;padding:0}.sw-list li{padding:14px 0;border-top:1px solid #e4ebe5}.sw-list .sw-value{white-space:nowrap;font-weight:600}.sw-list a{font-weight:500}.sw-empty{padding:18px 0;color:#647770;font-size:13px}.sw-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px}.sw-panel button{font:inherit}.st-wallet :focus-visible{outline:3px solid #6b9651;outline-offset:4px}.sw-status{padding:18px;border:1px solid #d9e4df;border-radius:8px}.sw-error{color:#8c2739}.sw-eligible{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.sw-eligible a{font-size:12px;padding:9px 12px;border:1px solid #d1decd;border-radius:7px;max-width:100%}\n@media(max-width:700px){.st-wallet{padding:18px 14px 45px}.st-wallet h1{font-size:29px}.sw-grid{grid-template-columns:1fr}.sw-panel{padding:20px}.sw-heading{align-items:flex-start}.sw-heading>a{font-size:12px}.sw-big{font-size:42px}.sw-note .sw-row{align-items:flex-start}.sw-table th,.sw-table td{padding:12px 8px}.sw-substats{gap:24px}}\n";

// statstrade-web.feature.reputation.wallet/numberLabel [10] 
export function numberLabel(value){
  return ((null == value) || !Number.isFinite(Number(value))) ? "—" : Number(value).toLocaleString("en-AU",{"maximumFractionDigits":1});
}

// statstrade-web.feature.reputation.wallet/dateLabel [12] 
export function dateLabel(value){
  if(!value){
    return "—";
  }
  let date = new Date(((typeof value) == "number") ? value : value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-AU",{
    "day":"numeric",
    "month":"short",
    "year":"numeric",
    "timeZone":"Australia/Melbourne"
  });
}

// statstrade-web.feature.reputation.wallet/ScopeTable [16] 
export function ScopeTable({rows}){
  return (
    <div className="sw-table">
      <table>
        <thead>
          <tr>
            <th scope="col">Expertise</th>
            <th scope="col">Reputation</th>
            <th scope="col">Accuracy</th>
            <th scope="col">Contributions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(function (row){
            let m = row.metrics;
            return (
              <tr key={row.id}>
                <td>
                  {row.title}
                  {row.level ? (
                    <small>
                      {(row.level == "council") ? "Council" : ((row.level == "state") ? "State / territory" : "Federal")}
                    </small>) : null}
                </td>
                <td>{numberLabel(m.reputation_points)}</td>
                <td>
                  {(m.forecasts > 0) ? (numberLabel(m.accuracy) + "%") : "—"}
                  <small>
                    {(m.forecasts > 0) ? (m.forecasts + " resolved" + (m.provisional ? " · provisional" : "")) : "Not rated yet"}
                  </small>
                </td>
                <td>{numberLabel(m.contributions)}</td>
              </tr>);
          })}
        </tbody>
      </table>
    </div>);
}

// statstrade-web.feature.reputation.wallet/WalletContent [24] 
export function WalletContent({api}){
  let [scope,setScope] = React.useState("subjects");
  let data = api.data || {};
  let bank = data.bank;
  let rep = data.reputation;
  let overall = (rep && rep.overall) || {};
  let ready = api.owner.status == "ready";
  let offset = Number((data.pagination && data.pagination.offset) || 0);
  let more = ((data.awards || []).length >= 20) || ((data.exchanges || []).length >= 20);
  return (
    <section className="st-wallet">
      <style>{styles}</style>
      <header className="sw-heading">
        <div>
          <span className="sw-eyebrow">Your account</span>
          <h1>Wallet & reputation</h1>
          <p className="sw-muted">Points to take part. Expertise you build over time.</p>
        </div>
        <Link href="/account/activity" prefetch={false}>My activity ↗</Link>
      </header>
      {api.error ? (
        <div role="alert" className="sw-status sw-error">
          {api.error}
          <button className="st-secondary-button" onClick={api.refresh}>Retry</button>
        </div>) : null}
      {!ready ? (
        <p className="sw-status" role="status">Loading your wallet…</p>) : (
        <div>
          <div className="sw-grid">
            <section className="sw-panel sw-bank" aria-label="Spendable points">
              <span className="sw-eyebrow">Spendable points</span>
              <strong className="sw-big">{numberLabel(bank && bank.available)}</strong>
              <p className="sw-muted">Available to forecast</p>
              {bank ? (
                <div>
                  <div className="sw-meter" aria-hidden={true}>
                    <span
                      style={{
                          "width":((bank.bank_cap > 0) ? Math.min(100,Math.max(0,100 * (bank.available / bank.bank_cap))) : 0) + "%"
                        }}/>
                  </div>
                  <div className="sw-row sw-muted">
                    <span>
                      {numberLabel(bank.daily_amount) + " / day" + (bank.enabled ? " recharge" : " · recharge paused")}
                    </span>
                    <span>{numberLabel(bank.bank_cap) + " refill cap"}</span>
                  </div>
                  <p className="sw-muted">
                    {bank.enabled ? ("Next daily recharge: " + dateLabel(bank.next_credit_at) + ". Refills stop at the cap; winnings can take your balance above it.") : "Daily recharge is currently paused."}
                  </p>
                  <div className="sw-substats">
                    <div>
                      <strong>{numberLabel(bank.committed)}</strong>
                      <span className="sw-muted">committed</span>
                    </div>
                    <div>
                      <strong>{numberLabel(bank.claimable)}</strong>
                      <span className="sw-muted">claimable</span>
                    </div>
                  </div>
                </div>) : (
                <p className="sw-muted">
                  A spendable points programme has not been configured for this publisher.
                </p>)}
              <div className="sw-actions">
                <Link href="/topics" prefetch={false}>Explore forecasts →</Link>
                <small>Statstrade points</small>
              </div>
            </section>
            <section className="sw-panel" aria-label="Accumulated reputation">
              <span className="sw-eyebrow">Accumulated reputation</span>
              <strong className="sw-big">{numberLabel(overall.reputation_points)}</strong>
              <p className="sw-muted">
                Earned through scored forecasts and approved contributions. Exchanges do not reduce this record; scoring corrections can adjust it.
              </p>
              <div className="sw-repstats">
                <div>
                  <strong>
                    {(overall.forecasts > 0) ? (numberLabel(overall.accuracy) + "%") : "—"}
                  </strong>
                  <span className="sw-muted">forecast accuracy</span>
                </div>
                <div>
                  <strong>{numberLabel(overall.contributions)}</strong>
                  <span className="sw-muted">contributions</span>
                </div>
              </div>
              <p className="sw-muted">
                {numberLabel(overall.forecasts) + " resolved forecasts" + (overall.provisional ? " · provisional score" : "")}
              </p>
              <p className="sw-muted">
                {numberLabel(data.redeemable) + " unredeemed · " + numberLabel(data.redeemed) + " redeemed into topics. Eligibility depends on matching tags."}
              </p>
            </section>
          </div>
          <section
            className="sw-note sw-section"
            aria-label="Reputation exchange rules">
            <div className="sw-row">
              <h2>Put your expertise behind a call</h2>
              <strong className="sw-ratio">2 → 1</strong>
            </div>
            <p>
              Exchange 2 reputation for 1 spendable point in a topic with matching subject and regional tags. Points are created and committed to that topic immediately. Your banked balance stays separate.
            </p>
            {((data.eligible_topics || []).length > 0) ? (
              <div className="sw-eligible">
                {data.eligible_topics.map(function (topic){
                  return (
                    <Link key={topic.id} href={"/topics/" + topic.id} prefetch={false}>{topic.title} →</Link>);
                })}
              </div>) : (
              <p className="sw-muted">
                No matching exchange topics available right now. Eligible topics appear here when you have unredeemed reputation and a matching market is open.
              </p>)}
          </section>
          <section className="sw-panel sw-section" aria-label="Your expertise">
            <div className="sw-row">
              <h2>Your expertise</h2>
              <div className="sw-tabs" aria-label="Reputation breakdown">
                <button
                  type="button"
                  aria-pressed={scope == "subjects"}
                  onClick={function (){
                      setScope("subjects");
                    }}>Subjects
                </button>
                <button
                  type="button"
                  aria-pressed={scope == "regions"}
                  onClick={function (){
                      setScope("regions");
                    }}>Regions
                </button>
              </div>
            </div>
            <p className="sw-muted">
              {(scope == "subjects") ? "Your reputation across Australia's major issues." : "Federal, state / territory and council expertise. Council contributions also count towards their state."}
            </p>
            <ScopeTable rows={(rep && rep[scope]) || []}/>
            <p className="sw-muted">
              Subjects and regions overlap. Their totals are not added together. Accuracy and contributions are separate from points.
            </p>
          </section>
          <div className="sw-grid sw-section">
            <section className="sw-panel">
              <h2>Reputation activity</h2>
              <p className="sw-muted">Recorded awards and corrections.</p>
              {((data.awards || []).length == 0) ? (
                <p className="sw-empty">Your first confirmed award will appear here.</p>) : (
                <ul className="sw-list">
                  {data.awards.map(function (award){
                    return (
                      <li key={award.id}>
                        <div className="sw-row">
                          <h3>
                            {(award.type == "revoke") ? "Award correction" : ((award.source_type == "contribution") ? "Contribution award" : "Forecast award")}
                          </h3>
                          <span className="sw-value">
                            {((award.amount > 0) ? "+" : "") + numberLabel(award.amount)}
                          </span>
                        </div>
                        <p className="sw-muted">{(award.subjects || []).join(" · ")}</p>
                        <small className="sw-muted">{dateLabel(award.occurred_at)}</small>
                      </li>);
                  })}
                </ul>)}
            </section>
            <section className="sw-panel">
              <h2>Exchange history</h2>
              <p className="sw-muted">Reputation redeemed into topic entries.</p>
              {((data.exchanges || []).length == 0) ? (
                <p className="sw-empty">
                  No exchanges yet. Your topic and point split will be recorded when you commit.
                </p>) : (
                <ul className="sw-list">
                  {data.exchanges.map(function (entry){
                    return (
                      <li key={entry.id}>
                        <Link href={"/topics/" + entry.topic_id} prefetch={false}>{entry.title}</Link>
                        <p>
                          {numberLabel(entry.reputation_spent) + " reputation → " + numberLabel(entry.points_committed) + " points"}
                        </p>
                        <p className="sw-muted">
                          {"Yes " + entry.yes_percent + "% · No " + (100 - entry.yes_percent) + "%"}
                        </p>
                        <small className="sw-muted">
                          {dateLabel(entry.created_at) + (entry.reversed_at ? " · reversed; reputation restored" : " · committed")}
                        </small>
                      </li>);
                  })}
                </ul>)}
            </section>
          </div>
          {((offset > 0) || more) ? (
            <nav className="sw-actions" aria-label="Wallet history pages">
              <button
                className="st-secondary-button"
                disabled={api.busy || (offset <= 0)}
                onClick={function (){
                    api.setInput({"offset":Math.max(0,offset - 20)});
                  }}>Previous
              </button>
              <span>{"History page " + (1 + (offset / 20))}</span>
              <button
                className="st-secondary-button"
                disabled={api.busy || !more}
                onClick={function (){
                    api.setInput({"offset":offset + 20});
                  }}>Next
              </button>
            </nav>) : null}
        </div>)}
    </section>);
}

// statstrade-web.feature.reputation.wallet/Wallet [81] 
export function Wallet(){
  let api = page_api.usePageApi("wallet");
  return (
    <WalletContent api={api}/>);
}