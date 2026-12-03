import * as router from 'next/router'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as page from '@statstrade/edge/substrate/group-page.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as cards from '@statstrade/feature/newsroom/cards.jsx'

import * as article from '@statstrade/feature/newsroom/article.jsx'

// statstrade-web.feature.newsroom.public-page/ArticleLayout [14] 
export function ArticleLayout({selected}){
  let related = page_api.usePageApi("reader-feed");
  return (
    <div className="st-story-layout">
      <div className="st-story-reading">
        <civic.PublicationContext/>
        <a href="/newsroom">← All reporting</a>
        <article.Article article={selected}/>
        <section className="st-civic-section">
          <h2>More to explore</h2>
          <div className="st-report-grid">
            {(related.data.items || []).filter(function (row){
              return !(row.id == selected.id);
            }).slice(0,3).map(function (row){
              return (
                <cards.StoryCard key={row.id} row={row}/>);
            })}
          </div>
        </section>
      </div>
      <aside className="st-story-aside st-forecast-rail">
        <h2>What happens next?</h2>
        <civic.Status api={related}/>
        {(related.data.questions || []).map(function (row){
          return (
            <civic.ForecastCard key={row.id} row={row}/>);
        })}
        {((related.owner.status == "ready") && ((related.data.questions || []).length == 0)) ? (
          <p>No linked forecasts are open yet.</p>) : null}
      </aside>
    </div>);
}

// statstrade-web.feature.newsroom.public-page/Articles [21] 
export function Articles({owner,publication_id}){
  let rows = page.useGroupModel(owner["handle"],"snapshot");
  let selected = rows.find(function (row){
    return row["id"] == publication_id;
  });
  return (
    <section className="st-page st-reporting-page">
      {publication_id ? null : (
        <header className="st-page__heading">
          <div>
            <p className="st-kicker">Politics · Economy · Business</p>
            <h1>{publication_id ? "Article" : "Reporting"}</h1>
            <p>Reporting and supporting sources from the newsroom.</p>
          </div>
          <button
            className="st-secondary-button"
            disabled={owner["busy"]}
            onClick={function (){
                owner["controller"].refresh("snapshot");
              }}>Refresh
          </button>
        </header>)}
      {publication_id ? (selected ? (
        <ArticleLayout selected={selected}/>) : (
        <section className="st-panel">
          <h2>Article unavailable</h2>
          <p role="status">This article is unavailable or has been withdrawn.</p>
        </section>)) : (
        <section className="st-report-grid">
          {rows.map(function (row){
            return (
              <cards.StoryCard key={row.id} row={row}/>);
          })}
          {(rows.length == 0) ? (
            <section className="st-panel st-user-empty">
              <h2>No published reporting yet</h2>
              <p>
                Approved articles will appear here once they are explicitly published.
              </p>
              <a className="st-secondary-button" href="/topics">Explore open questions</a>
            </section>) : null}
        </section>)}
      {owner["error"] ? (
        <p role="alert" className="st-notice">{owner["error"]}</p>) : null}
    </section>);
}

// statstrade-web.feature.newsroom.public-page/PublicationContent [39] 
export function PublicationContent({publication_id}){
  let api = page_api.usePageApi(publication_id ? "newsroom-detail" : "newsroom");
  let owner = api.owner;
  return (owner.status == "ready") ? (
    <Articles
      key={owner.handle.spec.group_id}
      owner={owner}
      publication_id={publication_id}/>) : (
    <section className="st-page">
      {(owner.status == "error") ? (
        <p role="alert">Unable to load newsroom publications.</p>) : (
        <loading.LoadingBar/>)}
      {owner.error ? (
        <div>
          <p role="alert">{owner.error}</p>
          <button className="st-secondary-button" onClick={api.refresh}>Retry</button>
        </div>) : null}
    </section>);
}

// statstrade-web.feature.newsroom.public-page/NewsroomPage [48] 
export function NewsroomPage({detail}){
  let route = router.useRouter();
  let id = route["query"]["publication_id"];
  return (detail && !route.isReady) ? (
    <loading.LoadingBar/>) : (
    <PublicationContent publication_id={detail ? id : null}/>);
}