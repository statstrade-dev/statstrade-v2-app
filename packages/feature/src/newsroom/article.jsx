import * as contract from '@statstrade/feature/newsroom/handoff-contract.js'

import React from 'react'

import * as cards from '@statstrade/feature/newsroom/cards.jsx'

// statstrade-web.feature.newsroom.article/Article [8] 
export function Article({article,featured}){
  let blocks = contract.markdownBlocks(article["markdown"]);
  return (
    <article
      className={"st-editorial-article" + (featured ? " st-editorial-article--featured" : "")}
      style={featured ? null : {
          "maxWidth":780,
          "margin":"24px auto",
          "padding":24,
          "lineHeight":1.7
        }}>
      {featured ? (
        <p className="st-kicker">Featured editorial</p>) : null}
      {React.createElement(featured ? "h2" : "h1",null,article["headline"])}
      <p className="st-article-standfirst">{article["standfirst"]}</p>
      <p><small>{article["organization"] || "Statstrade"}</small></p>
      {article.published_at ? (
        <p className="st-civic-meta">
          <time dateTime={article.published_at}>
            {"Published " + new Date(article.published_at).toLocaleDateString("en-AU",{"day":"numeric","month":"short","year":"numeric"})}
          </time>
        </p>) : null}
      <cards.EditorialImage image={article.image}/>
      {blocks.map(function (block,index){
        return React.createElement(
          (block["kind"] == "heading") ? ("h" + Math.min(6,1 + block["level"])) : "p",
          {"key":index,"style":{"whiteSpace":"pre-wrap"}},
          block["text"]
        );
      })}
      {featured ? null : (
        <h2>Sources</h2>)}
      {featured ? null : (
        <ol>
          {(article["sources"] || []).map(function (source){
            let url = contract.safeUrl(source["url"]);
            return (
              <li key={source["id"]}>
                {url ? (
                  <a href={url} rel="noopener noreferrer">{source["title"]}</a>) : (
                  <span>{source["title"]}</span>)}
                 — 
                {source["publisher"]}
              </li>);
          })}
        </ol>)}
    </article>);
}