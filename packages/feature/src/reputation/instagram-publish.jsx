import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.reputation.instagram-publish/InstagramPublish [3] 
export function InstagramPublish({question}){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let [opened,setOpened] = React.useState(false);
  let [caption,setCaption] = React.useState(question.title);
  let [publication,setPublication] = React.useState(null);
  let [mediaId,setMediaId] = React.useState("");
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let requestId = React.useRef(crypto.randomUUID());
  let base = "https://api.statstrade.com.au/v1/instagram/questions/" + question.id + "/publication";
  function request(body){
    return fetch(base,{
      "method":body ? "POST" : "GET",
      "headers":{
            "Authorization":"Bearer " + token,
            "Content-Type":"application/json"
          },
      "body":body ? JSON.stringify(body) : null
    }).then(async function (response){
      let value = await response.json();
      if(!response.ok){
        throw new Error(value.error || "Instagram publishing is unavailable.");
      }
      return value.publication;
    });
  }
  function acceptPublication(value){
    setPublication(value);
    if(value && value.caption){
      let marker = "\n\nhttps://statstrade.com.au/questions/" + question.id + "\n\nForecast by commenting ";
      let index = value.caption.lastIndexOf(marker);
      if(index >= 0){
        setCaption(value.caption.slice(0,index));
      }
    }
  }
  function reconcile(){
    setBusy(true);
    setError(null);
    request({"action":"reconcile","mediaId":mediaId}).then(acceptPublication).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function refresh(){
    setBusy(true);
    setError(null);
    request(null).then(acceptPublication).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function publish(){
    setBusy(true);
    setError(null);
    request({
      "requestId":(publication && publication.request_id) ? publication.request_id : requestId.current,
      "caption":caption
    }).then(acceptPublication).catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  React.useEffect(function (){
    setPublication(null);
    setOpened(false);
    setCaption(question.title);
    requestId.current = crypto.randomUUID();
  },[question.id]);
  return (
    <section
      className="st-panel st-user-market-panel st-instagram-publish"
      aria-label="Publish question to Instagram">
      <h2>Instagram post</h2>
      <p>
        Publish this question to @statstrade.com.au. Forecast comments will be linked to this question’s points tally.
      </p>
      <button
        type="button"
        className="st-secondary-button"
        disabled={busy || !token}
        onClick={function (){
            setOpened(true);
            refresh();
          }}>Prepare Instagram post
      </button>
      {opened ? (
        <div>
          {(publication && (publication.status == "published")) ? (
            <div>
              <p role="status">Published and linked to this question.</p>
              <a
                href={publication.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="st-primary-button">View Instagram post
              </a>
            </div>) : (
            <div>
              <img
                src={"/api/instagram/card?topic=" + question.id}
                alt="Instagram question card preview"
                style={{"width":"100%","maxWidth":360,"height":"auto"}}/>
              <label htmlFor={"instagram-caption-" + question.id}>
                Caption introduction
                <textarea
                  id={"instagram-caption-" + question.id}
                  aria-label="Caption introduction"
                  value={caption}
                  maxLength={1500}
                  disabled={busy || (publication && !(publication.status == "draft"))}
                  onChange={function (e){
                      setCaption(e.target.value);
                    }}/>
              </label>
              <p>
                The caption also includes the question URL and these instructions:
              </p>
              <blockquote>
                Comment /yes 5 70% to forecast. Guests receive 5 sponsored points per post per Canberra day; linked members receive 10. Remaining sponsored points are used first, then banked points. Whole units apply: spend and percentages may round. Your receipt shows the actual allocation. Every new valid comment commits another entry. Editing or deleting a comment does not undo it.
              </blockquote>
              <p>The image is a snapshot. The live tally is on Statstrade.</p>
              <a href="/admin/settings?messaging=instagram">Check Instagram authorization</a>
              {(publication && ["publishing","uncertain"].includes(publication.status)) ? (
                <div>
                  <p role="status">
                    Publishing needs reconciliation. Check the actual Instagram account before retrying; another post will not be sent automatically.
                  </p>
                  <label>
                    Published Instagram media ID
                    <input
                      aria-label="Published Instagram media ID"
                      value={mediaId}
                      inputMode="numeric"
                      onChange={function (e){
                          setMediaId(e.target.value);
                        }}/>
                  </label>
                  <button
                    type="button"
                    className="st-secondary-button"
                    disabled={busy || !mediaId}
                    onClick={reconcile}>Verify and link published post
                  </button>
                </div>) : (
                <button
                  type="button"
                  className="st-primary-button"
                  disabled={busy || !token}
                  onClick={publish}>{busy ? "Publishing…" : "Publish to Instagram"}
                </button>)}
            </div>)}
          {publication ? (
            <p role="status">{"Publication status: " + publication.status}</p>) : null}
          {(publication && publication.activity) ? (
            <p role="status">
              {publication.activity.committed + " forecast comments recorded · " + publication.activity.rejected + " rejected"}
            </p>) : null}
          <button
            type="button"
            className="st-secondary-button"
            disabled={busy}
            onClick={refresh}>Refresh publication status
          </button>
        </div>) : null}
      {error ? (
        <p role="alert">{error}</p>) : null}
    </section>);
}

// statstrade-web.feature.reputation.instagram-publish/InstagramPublicationEntry [58] 
export function InstagramPublicationEntry({question}){
  let entry = React.useContext(auth.AuthEntryContext);
  let token = entry && entry.session && entry.session.access_token;
  let actor = entry && entry.session && entry.session.user && entry.session.user.id;
  let scope = (actor || "guest") + ":" + question.id;
  let [permission,setPermission] = React.useState(null);
  React.useEffect(function (){
    let active = true;
    if(token){
      fetch(
        "https://api.statstrade.com.au/v1/instagram/questions/" + question.id + "/publication",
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
      <summary>Instagram publishing</summary>
      <InstagramPublish key={scope} question={question}/>
    </details>);
}