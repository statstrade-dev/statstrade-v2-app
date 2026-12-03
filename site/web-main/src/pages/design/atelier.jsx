import React from 'react'

import * as trade from '@statstrade/feature/reputation/trade-ticket.jsx'

import * as pool from '@statstrade/feature/reputation/pool-ticket.jsx'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as preferences from '@statstrade/feature/profile/preferences.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as market from '@statstrade/feature/reputation/market-context.jsx'

import * as cards from '@statstrade/feature/newsroom/cards.jsx'

import * as article from '@statstrade/feature/newsroom/article.jsx'

// statstrade-web.page.design.atelier/getServerSideProps [4] 
export function getServerSideProps(){
  return (process.env.NODE_ENV == "development") ? {"props":{}} : {"notFound":true};
}

// statstrade-web.page.design.atelier/Stories [5] 
export var Stories = [
  {
  "id":"preview-politics",
  "organization":"Politics · Illustrative",
  "image":{
    "preview_src":"/design-assets/canberra.webp",
    "alt":"Illustrative pencil drawing of Parliament House, Canberra",
    "credit":"AI-generated reference-based illustration · Context image, not event photography"
  },
  "headline":"The decisions shaping Australia's next chapter",
  "standfirst":"A sample briefing on parliamentary priorities and the evidence behind them."
},
  {
  "id":"preview-economy",
  "organization":"Economy · Illustrative",
  "image":{
    "preview_src":"/design-assets/rba.webp",
    "alt":"Illustrative pencil drawing of the Reserve Bank in Sydney",
    "credit":"AI-generated reference-based illustration · Context image, not event photography"
  },
  "headline":"What the next rates decision could mean",
  "standfirst":"Households, inflation and the questions that remain open."
},
  {
  "id":"preview-business",
  "organization":"Business · Illustrative",
  "headline":"The changing outlook for Australian enterprise",
  "standfirst":"Investment, competition and the public record behind the headlines."
}
];

// statstrade-web.page.design.atelier/Question [8] 
export var Question = {
  "id":"preview-question",
  "title":"Will the next policy decision change the outlook?",
  "status":"open",
  "closes_at":"2027-03-01",
  "resolution_estimate":"2027-03-02"
};

// statstrade-web.page.design.atelier/curveSample [9] 
export function curveSample(unused,index){
  let progress = index / 100;
  return {
    "time":1800000000000 + (index * 864000),
    "bonus":0.3 * (1 - ((3 * progress * progress) - (2 * progress * progress * progress)))
  };
}

// statstrade-web.page.design.atelier/PreviewCurve [12] 
export var PreviewCurve = Array.from({"length":101}).map(curveSample);

// statstrade-web.page.design.atelier/Page [13] 
export function Page(){
  let [screen,setScreen] = React.useState("Today");
  let [phase,setPhase] = React.useState("vesting");
  let curve = PreviewCurve;
  let [state,setState] = React.useState("populated");
  return (
    <section className="st-page st-civic-page">
      <p className="st-notice">
        DESIGN PREVIEW · Illustrative content only · No account or database connection · Submissions disabled
      </p>
      <header className="st-civic-heading">
        <p className="st-kicker">Politics · Economy · Business</p>
        <h1>The public record.</h1>
        <p>Teal Atelier · shared live-page components</p>
      </header>
      <label>
        Preview state 
        <select
          value={state}
          onChange={function (e){
              setState(e.target.value);
            }}>
          {["populated","empty","loading","error"].map(function (value){
            return (
              <option key={value} value={value}>{value}</option>);
          })}
        </select>
      </label>
      <nav className="st-personal-bar" aria-label="Preview screens">
        {["Today","Article","Forecast","Preferences","Activity"].map(function (value){
          return (
            <button
              key={value}
              aria-pressed={screen == value}
              onClick={function (){
                  setScreen(value);
                }}>{value}
            </button>);
        })}
      </nav>
      {!(state == "populated") ? (
        <p role={(state == "error") ? "alert" : "status"}>
          {(state == "empty") ? "No published reporting yet." : ((state == "loading") ? "Loading reporting…" : "Unable to load reporting. Try again.")}
        </p>) : ((screen == "Today") ? (
        <div>
          <section className="st-setup-invitation">
            <div>
              <p className="st-kicker">Welcome to Statstrade</p>
              <h2>Your neighbourhood. Your interests. Your feed.</h2>
              <p>Choose the areas and subjects you want to keep in view.</p>
            </div>
            <button
              className="st-primary-button"
              onClick={function (){
                  setScreen("Preferences");
                }}>Set up my profile ↗
            </button>
          </section>
          <div className="st-news-layout">
            <div className="st-report-grid">
              {Stories.map(function (row){
                return (
                  <cards.StoryCard key={row.id} row={row}/>);
              })}
            </div>
            <aside className="st-forecast-rail">
              <h2>What happens next?</h2>
              <civic.ForecastCard row={Question}/>
            </aside>
          </div>
        </div>) : ((screen == "Article") ? (
        <div className="st-news-layout">
          <article.Article
            article={{
                "headline":"A closer look at the evidence",
                "standfirst":"Illustrative article layout",
                "organization":"Statstrade design preview",
                "image":Stories[0].image,
                "markdown":"## What we know\nA compact reading layout keeps evidence and context in view.\n\n## What remains uncertain\nReporting and forecast resolution are reviewed separately.",
                "sources":[]
              }}/>
          <aside className="st-forecast-rail">
            <h2>Related forecasts</h2>
            <civic.ForecastCard row={Question}/>
          </aside>
        </div>) : ((screen == "Preferences") ? (
        <preferences.PreferencesForm
          initial={preferences.Empty}
          illustrative={true}
          save={function (values){
              return Promise.resolve(values);
            }}/>) : ((screen == "Activity") ? (
        <civic.ActivityContent
          api={{
              "owner":{"status":"ready"},
              "data":{
                    "followed":[],
                    "contributions":[],
                    "forecasts":[],
                    "predictions":[]
                  },
              "input":{},
              "busy":false
            }}/>) : (
        <section className="st-panel">
          <p className="st-kicker">Question · Illustrative</p>
          <h1>{Question.title}</h1>
          <label>
            Market stage 
            <select
              aria-label="Market stage"
              value={phase}
              onChange={function (event){
                  setPhase(event.target.value);
                }}>
              {[
                "deployed",
                "subscription",
                "vesting",
                "trading",
                "closed",
                "resolved",
                "settled",
                "completed",
                "discarded"
              ].map(function (value){
                return (
                  <option key={value} value={value}>{market.phaseLabel(value)}</option>);
              })}
            </select>
          </label>
          <market.MarketContext
            market={{
                "bonus_rate":(phase == "vesting") ? 0.15 : 0,
                "vesting_end":1800086400000,
                "book":[],
                "frozen_pool":["trading","closed","resolved","settled","completed","discarded"].includes(phase) ? 1000 : null,
                "vesting_start":1800000000000,
                "status":phase,
                "curve":curve,
                "curve_type":"smoothstep",
                "trades":[]
              }}/>
          <p>
            Resolution criteria: the published decision must explicitly record the change by the closing date.
          </p>
          {React.createElement(page_api.PageContext.Provider,{"value":{"actor":null}},React.createElement(pool.PoolTicket,{
            "api":{
              "data":{"pool":{"can_buy":false,"totals":[],"rewards":[]}},
              "busy":false
            },
            "question":Question,
            "open":false
          }),["trading","closed","resolved","settled","completed","discarded"].includes(phase) ? React.createElement(trade.TradeTicket,{
            "api":{
              "data":{
                "market":{"frozen_pool":1000,"can_trade":false,"orders":[],"holdings":[]},
                "prospects":[]
              }
            },
            "question":Question
          }) : null)}
        </section>)))))}
    </section>);
}

// statstrade-web.page.design.atelier/flags [39] 
Page["designPreview"] = true;
Page["pageModelKey"] = "/design/atelier";

export default Page