import React from 'react'

// statstrade-web.feature.civic.storyline-research/wordCount [3] 
export function wordCount(text){
  let prose = String(text || "").replace(new RegExp("```timeline\\n[\\s\\S]*?\\n```","g"),"").split(new RegExp("^## Sources\\s*$","m"));
  let clean = prose[0].replace(new RegExp("\\[([^\\]]+)\\]\\([^)]*\\)","g"),"$1").trim();
  return clean ? clean.split(new RegExp("\\s+")).length : 0;
}

// statstrade-web.feature.civic.storyline-research/safeLink [7] 
export function safeLink(value){
  try{
    let url = new URL(value);
    return (["http:","https:"].includes(url.protocol) && !url.username && !url.password) ? url.href : null;
  }
  catch(e){
    return null;
  }
}

// statstrade-web.feature.civic.storyline-research/inlineLinks [11] 
export function inlineLinks(text){
  let pattern = new RegExp("\\[([^\\]]+)\\]\\((https?://[^\\s)]+)\\)","g");
  let nodes = [];
  let cursor = 0;
  let match = null;
  while(match = pattern.exec(text)){
    nodes.push(text.slice(cursor,match.index));
    let url = safeLink(match[2]);
    !url ? nodes.push(match[1]) : nodes.push(React.createElement("a",{
      "key":match.index,
      "href":url,
      "target":"_blank",
      "rel":"noopener noreferrer"
    },match[1]));
    cursor = (match.index + match[0].length);
  }
  nodes.push(text.slice(cursor));
  return nodes;
}

// statstrade-web.feature.civic.storyline-research/timelineRows [21] 
export function timelineRows(block){
  return block.replace(new RegExp("^```timeline\\n|\\n```$","g"),"").split("\n").map(function (line){
    let parts = line.split(new RegExp("\\s*\\|\\s*"));
    return {
      "date":parts[0],
      "title":parts[1],
      "body":parts[2],
      "url":safeLink(parts[3]),
      "status":parts[4]
    };
  }).filter(function (row){
    return row.date && row.title && !Number.isNaN(Date.parse(row.date));
  });
}

// statstrade-web.feature.civic.storyline-research/TimelineFigure [26] 
export function TimelineFigure({block}){
  let rows = timelineRows(block);
  return (
    <figure
      className="st-research-timeline"
      aria-label="Sourced timeline">
      <figcaption>
        Timeline · Oldest to newest · Select a source to inspect the evidence
      </figcaption>
      <ol>
        {rows.map(function (row,index){
          return (
            <li
              key={index}
              className={(row.status || "").startsWith("Scheduled") ? "is-scheduled" : ""}>
              <time dateTime={row.date}>
                {new Date(row.date + "T12:00:00").toLocaleDateString("en-AU",{"day":"numeric","month":"short","year":"numeric"})}
              </time>
              <div>
                <span className="st-badge">{row.status}</span>
                <h3>{row.title}</h3>
                <p>{row.body}</p>
                {row.url ? (
                  <a href={row.url} target="_blank" rel="noopener noreferrer">View source ↗</a>) : null}
              </div>
            </li>);
        })}
      </ol>
    </figure>);
}

// statstrade-web.feature.civic.storyline-research/ResearchArticle [34] 
export function ResearchArticle({text}){
  let blocks = String(text || "").split(new RegExp("\\n\\s*\\n")).filter(Boolean);
  return (
    <article
      className="st-storyline-research"
      aria-label="Storyline research article">
      <p className="st-civic-meta">{wordCount(text) + " words · Research and analysis"}</p>
      {blocks.map(function (block,index){
        let heading = block.match(new RegExp("^(#{1,6})\\s+([\\s\\S]*)$"));
        if(block.startsWith("```timeline\n")){
          return (
            <TimelineFigure key={index} block={block}/>);
        }
        return React.createElement(
          heading ? ("h" + Math.min(6,Math.max(2,heading[1].length))) : "p",
          {"key":index},
          inlineLinks(heading ? heading[2] : block)
        );
      })}
    </article>);
}

// statstrade-web.feature.civic.storyline-research/ResearchEditor [43] 
export function ResearchEditor({value,onChange}){
  let [error,setError] = React.useState(null);
  return (
    <section className="st-research-editor">
      <label>
        Research article
        <textarea
          aria-label="Research article"
          maxLength={120000}
          value={value}
          onChange={function (e){
              onChange(e.target.value);
            }}/>
      </label>
      <p className="st-muted-copy" role="status">
        {wordCount(value) + " words · Editorial target: at least 5,000 words, excluding references."}
      </p>
      <label>
        Import research text
        <input
          type="file"
          accept=".txt,.md,.markdown,text/plain,text/markdown"
          onChange={function (e){
              let file = e.target.files[0];
              setError(null);
              if(file){
                if(file.size > 600000){
                  setError("Choose a text file under 600 KB.");
                  return;
                }
                file.text().then(function (text){
                  if(text.length > 120000){
                    throw new Error("Research article is limited to 120,000 characters.");
                  }
                  onChange(text);
                }).catch(function (err){
                  setError(err.message);
                });
              }
            }}/>
      </label>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <details>
        <summary>Preview research article</summary>
        <ResearchArticle text={value}/>
      </details>
    </section>);
}