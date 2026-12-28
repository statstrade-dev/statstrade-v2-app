import Link from 'next/link'

import React from 'react'

import * as mfa from '@statstrade/feature/auth/editorial-mfa.jsx'

import * as edition from '@statstrade/feature/civic/storyline-edition.jsx'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.newsroom.assigned-releases/AssignedReleaseDesk [9] 
export function AssignedReleaseDesk({token,actor}){
  let [assignments,setAssignments] = React.useState(null);
  let [active,setActive] = React.useState(null);
  let [revision,setRevision] = React.useState(null);
  let [note,setNote] = React.useState("");
  let [confirmed,setConfirmed] = React.useState(false);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  function request(operation,payload,signal){
    return fetch("/api/newsroom/release-" + operation,{
      "method":"POST",
      "signal":signal,
      "headers":{
            "Authorization":"Bearer " + token,
            "Content-Type":"application/json"
          },
      "body":JSON.stringify(payload)
    }).then(async function (response){
      let result = await response.json();
      if(!response.ok){
        throw new Error(result.error || "Release request failed.");
      }
      return result;
    });
  }
  React.useEffect(function (){
    let controller = new AbortController();
    request("list",{},controller.signal).then(function (data){
      setAssignments(data.imports);
    }).catch(function (e){
      if(e.name != "AbortError"){
        setAssignments([]);
      }
    });
    return function (){
      controller.abort();
    };
  },[token]);
  function inspect(row){
    return request("inspect",{"organization_id":row.org_id,"id":row.id}).then(function (result){
      setRevision(result);
      setConfirmed(false);
    });
  }
  function perform(work){
    setBusy(true);
    setError(null);
    work().catch(function (e){
      setError(e.message);
    }).finally(function (){
      setBusy(false);
    });
  }
  function choose(row){
    setActive(row);
    setRevision(null);
    setNote("");
    perform(async function (){
      await inspect(row);
    });
  }
  function transition(op){
    perform(async function (){
      await request(op,{
        "organization_id":active.org_id,
        "id":active.id,
        "reason":note,
        "confirmed_revision":confirmed ? revision.source_revision : null
      });
      await inspect(active);
      setNote("");
    });
  }
  if(!(assignments && assignments.length)){
    return (
      <details>
        <summary>Your Statstrade account ID</summary>
        <code>{actor}</code>
      </details>);
  }
  let pending = revision && (revision.status == "pending");
  let approved = revision && (revision.status == "approved");
  let changed = revision && (JSON.stringify(revision.base) != JSON.stringify(revision.current));
  let prepared = revision && revision.bundle.proposals.every(function (proposal){
    return Boolean(revision.prepared_proposals[proposal.id]);
  });
  return (
    <section className="st-panel" id="storyline-releases">
      <h2>Storyline releases</h2>
      <details>
        <summary>Your Statstrade account ID</summary>
        <code>{actor}</code>
      </details>
      {assignments.map(function (row){
        return (
          <p key={row.id}>
            <button
              type="button"
              disabled={busy}
              onClick={function (){
                  choose(row);
                }}>{row.title}
            </button>
          </p>);
      })}
      {error ? (
        <p role="alert">{error}</p>) : null}
      {revision ? (
        <section>
          <h3>{revision.bundle.briefing.title}</h3>
          <p>{revision.bundle.briefing.summary}</p>
          <p>{revision.bundle.briefing.importance}</p>
          <p>{revision.bundle.briefing.uncertainty}</p>
          <p>{revision.status}</p>
          <details>
            <summary>Review the proposed Storyline</summary>
            <edition.Reader doc={revision.bundle.document}/>
          </details>
          {revision.bundle.proposals.length ? (
            <div>
              <h4>Related Topics</h4>
              <ul>
                {revision.bundle.proposals.map(function (proposal){
                  return (
                    <li key={proposal.id}>
                      {proposal.data.title}
                      {revision.prepared_proposals[proposal.id] ? "" : " · awaiting mapping"}
                    </li>);
                })}
              </ul>
            </div>) : null}
          {changed ? (
            <details>
              <summary>Compare the changed destination</summary>
              <h4>Current briefing</h4>
              <p>
                {revision.current.briefing && revision.current.briefing.summary}
              </p>
              <h4>Current published Storyline</h4>
              {(revision.published && revision.published.document) ? (
                <edition.Reader doc={revision.published.document}/>) : (
                <p>No published edition yet.</p>)}
            </details>) : null}
          {(pending || approved) ? (
            <div>
              <mfa.EditorialMFA/>
              <label>
                Review note
                <input
                  value={note}
                  maxLength={2000}
                  onChange={function (e){
                      setNote(e.target.value);
                    }}/>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={function (e){
                      setConfirmed(e.target.checked);
                    }}/>
                {pending ? "Approve source revision " : "Publish source revision "}
                <code>{revision.source_revision}</code>
              </label>
              {pending ? (
                <button
                  type="button"
                  disabled={busy || changed || !prepared || !confirmed || !note.trim()}
                  onClick={function (){
                      transition("approve");
                    }}>Approve Storyline
                </button>) : null}
              {approved ? (
                <button
                  type="button"
                  disabled={busy || changed || !confirmed || !note.trim()}
                  onClick={function (){
                      transition("publish");
                    }}>Publish Storyline
                </button>) : null}
              {changed ? (
                <button
                  type="button"
                  disabled={busy || !note.trim()}
                  onClick={function (){
                      transition("refresh_review");
                    }}>Refresh review baseline
                </button>) : null}
              <button
                type="button"
                disabled={busy || !note.trim()}
                onClick={function (){
                    transition("request_changes");
                  }}>Request changes
              </button>
            </div>) : null}
          {(revision.status == "published") ? (
            <Link href={"/research/" + revision.issue_id}>Open published Storyline</Link>) : null}
        </section>) : null}
    </section>);
}

// statstrade-web.feature.newsroom.assigned-releases/AssignedReleases [87] 
export function AssignedReleases(){
  let entry = React.useContext(auth.AuthEntryContext);
  let session = entry && entry.session;
  return (session && session.access_token && session.user) ? (
    <AssignedReleaseDesk
      key={session.user.id}
      actor={session.user.id}
      token={session.access_token}/>) : null;
}