import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.reputation.threads-publish/ThreadsConnection [3] 
export function ThreadsConnection(){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let [connection,setConnection] = React.useState(null);
  let [message,setMessage] = React.useState("Checking Threads connection…");
  function refresh(){
    setConnection(null);
    setMessage("Checking Threads connection…");
    fetch(
      "https://api.statstrade.com.au/v1/threads/connection",
      {"headers":{"Authorization":"Bearer " + token}}
    ).then(async function (response){
      let data = await response.json();
      if(!response.ok){
        throw new Error(data.error || "Threads is not connected.");
      }
      setConnection(data);
      setMessage(null);
    }).catch(function (e){
      setMessage(e.message);
    });
  }
  React.useEffect(function (){
    if(token){
      refresh();
    }
  },[token]);
  if(!(token && entry.session.user && (entry.session.user.id == "49c4ec79-0cce-46f3-86a5-ba77553020ca"))){
    return null;
  }
  return (
    <section className="st-panel" aria-label="Threads connection">
      <h2>Threads publishing</h2>
      {connection ? (
        <p role="status">
          {"Connected to @" + connection.username + ". Publishing is authorized."}
        </p>) : (
        <p role="status">{message}</p>)}
      {connection ? (
        <p>
          {connection.replyForecastsAuthorized ? "Reply forecast permissions are authorized." : "Meta reply permissions are required for reply forecasts."}
        </p>) : null}
      {(connection && connection.replyForecastsAuthorized && !connection.automaticReceiptsAuthorized) ? (
        <p>
          Forecast receipts appear on Statstrade. Meta permission is required for automatic replies on Threads.
        </p>) : null}
      <p>
        Prepare a post from an open forecast question. Review the text and link, then choose Publish to Threads.
      </p>
      <button
        type="button"
        className="st-secondary-button"
        onClick={refresh}>Check Threads connection
      </button>
    </section>);
}

// statstrade-web.feature.reputation.threads-publish/ThreadsPublish [25] 
export function ThreadsPublish({question,token}){
  let url = "https://statstrade.com.au/questions/" + question.id;
  let [text,setText] = React.useState(
    question.title + "\n\nOpen Statstrade to prepare your forecast and get a code to reply here.\n" + url
  );
  let [publication,setPublication] = React.useState(null);
  let [opened,setOpened] = React.useState(false);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let requestId = React.useRef(crypto.randomUUID());
  let base = "https://api.statstrade.com.au/v1/threads/questions/" + question.id + "/publication";
  function request(body){
    setBusy(true);
    setError(null);
    fetch(base,{
      "method":body ? "POST" : "GET",
      "headers":{
            "Authorization":"Bearer " + token,
            "Content-Type":"application/json"
          },
      "body":body ? JSON.stringify(body) : null
    }).then(async function (response){
      let data = await response.json();
      if(!response.ok){
        throw new Error(data.error || "Threads publishing is unavailable.");
      }
      setPublication(data.publication);
      if(data.publication && data.publication.text_content){
        setText(data.publication.text_content);
      }
    }).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  let length = new TextEncoder().encode(text).length;
  let locked = publication && publication.id;
  let uncertain = publication && ["publishing","uncertain"].includes(publication.status);
  return (
    <section className="st-panel st-user-market-panel">
      <h2>Threads post</h2>
      <p>
        Publish as @statstrade.com.au. The post links readers to this forecast on Statstrade.
      </p>
      <button
        type="button"
        className="st-secondary-button"
        disabled={busy}
        onClick={function (){
            setOpened(true);
            request(null);
          }}>Prepare Threads post
      </button>
      {opened ? (
        <div>
          {(publication && (publication.status == "published")) ? (
            <p role="status">
              Published. 
              <a
                href={publication.permalink || "https://www.threads.com/@statstrade.com.au"}
                target="_blank"
                rel="noopener noreferrer">View on Threads ↗
              </a>
            </p>) : (
            <div>
              <label htmlFor={"threads-text-" + question.id}>
                Post text and forecast link
                <textarea
                  id={"threads-text-" + question.id}
                  value={text}
                  rows={7}
                  maxLength={500}
                  style={{"width":"100%","boxSizing":"border-box"}}
                  disabled={busy || locked}
                  onChange={function (e){
                      setText(e.target.value);
                    }}/>
              </label>
              <p>{length + "/500 bytes"}</p>
              <blockquote style={{"whiteSpace":"pre-wrap","overflowWrap":"anywhere"}}>{text}</blockquote>
              {uncertain ? (
                <p role="status">
                  Check the Threads account before any further action. This publication cannot be resent automatically.
                </p>) : (
                <button
                  type="button"
                  className="st-primary-button"
                  disabled={busy || (length > 500) || !text.includes(url)}
                  onClick={function (){
                      request({
                        "requestId":locked ? publication.request_id : requestId.current,
                        "text":text
                      });
                    }}>{busy ? "Publishing…" : "Publish to Threads"}
                </button>)}
            </div>)}
          {(publication && (publication.status == "draft")) ? (
            <p role="status">
              The container is processing. Check status, then publish again when ready.
            </p>) : null}
          <button
            type="button"
            className="st-secondary-button"
            disabled={busy}
            onClick={function (){
                request(null);
              }}>Check publication status
          </button>
        </div>) : null}
      {error ? (
        <p role="alert">{error}</p>) : null}
    </section>);
}

// statstrade-web.feature.reputation.threads-publish/ThreadsPublicationEntry [63] 
export function ThreadsPublicationEntry({question}){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let actor = entry && entry.session && entry.session.user && entry.session.user.id;
  let scope = (actor || "guest") + ":" + question.id;
  let [permission,setPermission] = React.useState(null);
  React.useEffect(function (){
    let active = true;
    if(token){
      fetch(
        "https://api.statstrade.com.au/v1/threads/questions/" + question.id + "/publication",
        {"headers":{"Authorization":"Bearer " + token}}
      ).then(function (response){
        if(active){
          setPermission({"scope":scope,"allowed":response.ok});
        }
      }).catch(function (){
        if(active){
          setPermission({"scope":scope,"allowed":false});
        }
      });
    }
    return function (){
      active = false;
    };
  },[scope,token]);
  if(!(token && permission && (permission.scope == scope) && permission.allowed)){
    return null;
  }
  return (
    <details className="st-topic-publishing">
      <summary>Threads publishing</summary>
      <ThreadsPublish key={scope} question={question} token={token}/>
    </details>);
}

// statstrade-web.feature.reputation.threads-publish/ThreadsForecastEntry [80] 
export function ThreadsForecastEntry({question}){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let [points,setPoints] = React.useState("5");
  let [yes,setYes] = React.useState("50");
  let [ticket,setTicket] = React.useState(null);
  let [receipt,setReceipt] = React.useState(null);
  let [error,setError] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  let [copied,setCopied] = React.useState(false);
  if(!token){
    return null;
  }
  let base = "https://api.statstrade.com.au/v1/threads/questions/" + question.id + "/forecast";
  let check = async function (){
    setError(null);
    setBusy(true);
    try{
      let response = await fetch(base,{"headers":{"Authorization":"Bearer " + token}});
      if(response.status == 404){
        throw new Error("Reply forecasts are unavailable for this question.");
      }
      let payload = await response.json();
      if(!response.ok){
        throw new Error(payload.error || "Could not check the forecast.");
      }
      setReceipt(payload);
    }
    catch(err){
      setError(err.message);
    }
    finally{
      setBusy(false);
    }
  };
  let prepare = async function (event){
    event.preventDefault();
    setTicket(null);
    setReceipt(null);
    setError(null);
    setCopied(false);
    setBusy(true);
    try{
      let response = await fetch(base,{
        "method":"POST",
        "headers":{
                "Authorization":"Bearer " + token,
                "Content-Type":"application/json"
              },
        "body":JSON.stringify({"amount":Number(points),"yesPercent":Number(yes)})
      });
      if(response.status == 404){
        throw new Error("Reply forecasts are unavailable for this question.");
      }
      let payload = await response.json();
      if(!response.ok){
        throw new Error(payload.error || "Could not prepare a forecast.");
      }
      setTicket(payload);
    }
    catch(err){
      setError(err.message);
    }
    finally{
      setBusy(false);
    }
  };
  return (
    <details className="st-topic-publishing">
      <summary>Forecast by replying on Threads</summary>
      <form onSubmit={prepare}>
        <p>
          Prepare a one-time reply code for this allocation. Posting it on the linked Thread submits your forecast.
        </p>
        <label htmlFor="threads-forecast-amount">Points</label>
        <input
          id="threads-forecast-amount"
          type="number"
          min={1}
          max={1000000}
          step={1}
          required={true}
          value={points}
          onChange={function (e){
              setPoints(e.target.value);
            }}/>
        <label htmlFor="threads-forecast-yes">Points allocated to Yes (%)</label>
        <input
          id="threads-forecast-yes"
          type="number"
          min={0}
          max={100}
          step={1}
          required={true}
          value={yes}
          onChange={function (e){
              setYes(e.target.value);
            }}/>
        <button type="submit" className="st-secondary-button" disabled={busy}>Prepare reply</button>
      </form>
      <button
        type="button"
        className="st-secondary-button"
        disabled={busy}
        onClick={check}>Check forecast receipt
      </button>
      {error ? (
        <p role="alert">{error}</p>) : null}
      {receipt ? (
        <div role="status">
          {(receipt.status == "committed") ? (
            <p>
              Recorded 
              {receipt.quote.total_spend}
               points. 
              {receipt.quote.input_legs.map(function (leg){
                return (
                  <span key={leg.prospect_id}>
                    {leg.shares}
                     
                    {(leg.prospect_id == receipt.quote.yes_id) ? "Yes" : "No"}
                     units. 
                  </span>);
              })}
            </p>) : (
            <p>
              {(receipt.status == "rejected") ? "No points were committed. Check that the question is open and you have enough points." : ((receipt.status == "waiting") ? "Waiting for your Threads reply. Replies are checked every five minutes." : ((receipt.status == "expired") ? "This reply code has expired." : "No Threads forecast yet."))}
            </p>)}
        </div>) : null}
      {ticket ? (
        <div>
          <p>
            The forecast will use 
            {ticket.quote.total_spend}
             points after whole-unit rounding. The code expires in 15 minutes.
          </p>
          <p>
            {ticket.quote.input_legs.map(function (leg){
              return (
                <span key={leg.prospect_id}>
                  {leg.shares}
                   
                  {(leg.prospect_id == ticket.quote.yes_id) ? "Yes" : "No"}
                   units. 
                </span>);
            })}
          </p>
          <p><code>{ticket.command}</code></p>
          <button
            type="button"
            className="st-secondary-button"
            onClick={function (){
                navigator.clipboard.writeText(ticket.command).then(function (){
                  setCopied(true);
                });
              }}>{copied ? "Copied" : "Copy reply"}
          </button>
          <a
            className="st-secondary-button"
            href={ticket.permalink}
            target="_blank"
            rel="noopener noreferrer">Open the Thread
          </a>
        </div>) : null}
    </details>);
}