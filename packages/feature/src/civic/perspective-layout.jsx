import * as contract from '@statstrade/feature/newsroom/handoff-contract.js'

import Link from 'next/link'

import * as publication from '@statstrade/feature/newsroom/article.jsx'

// statstrade-web.feature.civic.perspective-layout/PerspectiveLayout [7] 
export function PerspectiveLayout({lead,curated,sources,related,debate}){
  let references = (lead && lead.sources && lead.sources.length && lead.sources) || sources || [];
  return (
    <section className="st-perspectives-layout" aria-label="Perspectives">
      <div
        className="st-perspectives-layout__reading"
        id="featured-editorial">
        {lead ? (
          <publication.Article article={lead} featured={true}/>) : null}
        {(curated || []).map(function (voice,index){
          return (
            <article
              className="st-perspectives-layout__voice"
              key={voice.id + "-" + index}>
              <h3>{voice.attribution}</h3>
              <p>{voice.argument}</p>
              <a href={voice.url} target="_blank" rel="noopener noreferrer">Original source</a>
            </article>);
        })}
        {(!lead && !(curated || []).length) ? (
          <p>No editorials have been published yet.</p>) : null}
      </div>
      <aside
        className="st-perspectives-layout__context"
        aria-label="Context and sources">
        <nav aria-label="On this page">
          <h3>On this page</h3>
          <a href="#featured-editorial">{lead ? "Featured editorial" : "Editorial perspectives"}</a>
          <a href="#public-debate">Public debate</a>
        </nav>
        {references.length ? (
          <section>
            <h3>Editorial sources</h3>
            <ul>
              {references.map(function (source,index){
                let url = contract.safeUrl(source.url);
                return (
                  <li key={source.id || index}>
                    {url ? (
                      <a href={url} rel="noopener noreferrer">{source.title}</a>) : source.title}
                    {source.publisher ? (
                      <small>{source.publisher}</small>) : null}
                  </li>);
              })}
            </ul>
          </section>) : null}
        {(related || []).length ? (
          <section>
            <h3>Related reading</h3>
            <ul>
              {related.map(function (link){
                return (
                  <li key={link.href}><Link href={link.href} prefetch={false}>{link.title}</Link></li>);
              })}
            </ul>
          </section>) : null}
      </aside>
      <div className="st-perspectives-layout__debate">{debate}</div>
    </section>);
}