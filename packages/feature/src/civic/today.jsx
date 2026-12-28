import * as router from 'next/router'

import Link from 'next/link'

import React from 'react'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as coverage from '@statstrade/feature/civic/coverage-filters.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as prefs from '@statstrade/feature/profile/preferences.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as cards from '@statstrade/feature/newsroom/cards.jsx'

import * as headlines from '@statstrade/feature/home/headlines.jsx'

// statstrade-web.feature.civic.today/HomeLoading [3] 
export function HomeLoading(){
  return (
    <div
      className="st-news-skeleton"
      role="status"
      aria-label="Loading stories"
      aria-busy={true}>
      <span className="st-sr-only">Loading stories…</span>
      <div className="st-news-skeleton__content" aria-hidden={true}>
        <div className="st-news-skeleton__hero">
          <span className="st-news-skeleton__image"/>
          <span
            className="st-news-skeleton__line st-news-skeleton__line--short"/>
          <span
            className="st-news-skeleton__line st-news-skeleton__line--title"/>
          <span className="st-news-skeleton__line"/>
        </div>
        <div className="st-news-skeleton__grid">
          {[0,1,2].map(function (index){
            return (
              <div key={index} className="st-news-skeleton__card">
                <span className="st-news-skeleton__image"/>
                <span
                  className="st-news-skeleton__line st-news-skeleton__line--short"/>
                <span
                  className="st-news-skeleton__line st-news-skeleton__line--title"/>
                <span className="st-news-skeleton__line"/>
              </div>);
          })}
        </div>
      </div>
    </div>);
}

// statstrade-web.feature.civic.today/Today [10] 
export function Today({area}){
  let front = page_api.usePageApi("front-page");
  let news = page_api.usePageApi("reader-feed");
  let storylines = page_api.usePageApi("issues");
  let forecasts = page_api.usePageApi("forecasts");
  let context = React.useContext(page_api.PageContext);
  let route = router.useRouter();
  let [filters,setFilters] = React.useState({"view":"all","q":"","region":"","subject":"","offset":0});
  let [guest,setGuest] = React.useState(prefs.Empty);
  React.useEffect(function (){
    setGuest(prefs.guestPreferences());
  },[]);
  React.useEffect(function (){
    if(route.isReady){
      let offset = Number(route.query.offset);
      let next = {
        "view":["for-you","local","following","all"].includes(route.query.view) ? route.query.view : "all",
        "q":route.query.q || "",
        "region":(area && area.id) || route.query.region || "",
        "subject":route.query.subject || "",
        "offset":Number.isFinite(offset) ? Math.max(0,Math.min(100000,20 * Math.floor(offset / 20))) : 0
      };
      if(!context.actor && ["following"].includes(next.view)){
        next.view = "all";
      }
      let coverage_input = Object.assign({},coverage.queryFor(route.query),next,{"preferences":guest});
      front.setInput(coverage_input);
      setFilters(coverage_input);
      storylines.setInput(coverage_input);
      forecasts.setInput(
        Object.assign({},coverage_input,{"status":"open","limit":20,"offset":0})
      );
      news.setInput(coverage_input);
    }
  },[route.isReady,route.asPath,guest,context.actor,area && area.id]);
  let items = news.data.items || [];
  let stories = storylines.data.issues || [];
  let topics = forecasts.data.questions || [];
  let pending = [front,news,storylines,forecasts].some(function (api){
    return !api.error && !(api.owner.status == "ready");
  });
  if(pending){
    return (
      <section className="st-page st-civic-page st-discover">
        <HomeLoading/>
        {front.error ? (
          <civic.Status api={front}/>) : null}
        {news.error ? (
          <civic.Status api={news}/>) : null}
        {storylines.error ? (
          <civic.Status api={storylines}/>) : null}
        {forecasts.error ? (
          <civic.Status api={forecasts}/>) : null}
      </section>);
  }
  return (
    <section className="st-page st-civic-page st-discover">
      <section aria-labelledby="home-topics">
        <header className="st-civic-section-heading">
          {area ? (
            <h2 id="home-topics">Topics</h2>) : (
            <h1 id="home-topics">Topics</h1>)}
          <Link href="/topics" prefetch={false}>All topics →</Link>
        </header>
        {area ? null : (
          <details className="st-home-filters">
            <summary>Filter coverage</summary>
            <coverage.CoverageFilters hideNavigation={true}/>
          </details>)}
        <civic.Status api={forecasts}/>
        {topics.length ? (
          <div className="st-civic-forecast-grid">
            {topics.map(function (row){
              return (
                <civic.ForecastCard key={row.id} row={row}/>);
            })}
          </div>) : (forecasts.error ? null : (
          <p>No open topics match these filters.</p>))}
      </section>
      <civic.Status api={storylines}/>
      {stories.length ? (
        <section
          className="st-civic-section"
          aria-labelledby="home-storylines">
          <header className="st-civic-section-heading">
            <h2 id="home-storylines">Storylines</h2>
            <Link href="/research" prefetch={false}>All storylines →</Link>
          </header>
          <div className="st-civic-issue-grid">
            {stories.map(function (row){
              return (
                <civic.IssueCard key={row.id} row={row}/>);
            })}
          </div>
        </section>) : null}
      <civic.Status api={front}/>
      <headlines.Headlines items={front.data.headlines || []}/>
      <header className="st-news-section-heading">
        <p className="st-kicker">Understand the evidence. Explore the perspectives.</p>
        <h2>Latest reporting</h2>
      </header>
      <div className="st-news-layout">
        <div>
          <civic.Status api={news}/>
          {((filters.view == "following") && !context.actor) ? (
            <p>
              <a href={journey.signInHref("/?view=following")}>Sign in to see storylines you follow →</a>
            </p>) : null}
          <div className="st-report-grid">
            {items.map(function (row,index){
              return (
                <React.Fragment key={row.id}>
                  {((filters.view == "for-you") && (row.tier == 2) && ((index == 0) || (items[index - 1].tier < 2))) ? (
                    <h2 className="st-wider-context">Wider context</h2>) : null}
                  <cards.StoryCard row={row}/>
                </React.Fragment>);
            })}
          </div>
        </div>
      </div>
    </section>);
}