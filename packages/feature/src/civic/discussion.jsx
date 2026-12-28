import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as loading from '@statstrade/feature/visual/loading.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as layout from '@statstrade/feature/reputation/topic-layout.jsx'

import * as hub from '@statstrade/feature/civic/knowledge-api.jsx'

// statstrade-web.feature.civic.discussion/dateLabel [6] 
export function dateLabel(value){
  return new Date(value).toLocaleString("en-AU",{"dateStyle":"medium","timeStyle":"short"});
}

// statstrade-web.feature.civic.discussion/ViewForm [7] 
export function ViewForm({api,target,parent,onDone,onCancel,perspectives}){
  let [title,setTitle] = React.useState("");
  let titled = perspectives && !parent;
  let [body,setBody] = React.useState("");
  let [command,setCommand] = React.useState(function (){
    return crypto.randomUUID();
  });
  let [error,setError] = React.useState(null);
  React.useEffect(function (){
    if(parent){
      let input = document.getElementById("discussion-view");
      if(input){
        input.focus();
      }
    }
  },[parent]);
  return (
    <form
      className="st-discussion-form"
      id="discussion-compose"
      onSubmit={function (event){
          event.preventDefault();
          setError(null);
          api.command(Object.assign({
            "op":"discuss",
            "body":titled ? ("## " + title.trim() + "\n\n" + body) : body,
            "command_id":command,
            "parent_id":parent && parent.id
          },target)).then(function (){
            setBody("");
            setTitle("");
            setCommand(crypto.randomUUID());
            onDone();
          }).catch(function (e){
            setError(e.message);
          });
        }}>
      {titled ? (
        <label>
          Perspective headline
          <input
            required={true}
            maxLength={120}
            value={title}
            onChange={function (e){
                setTitle(e.target.value);
                setCommand(crypto.randomUUID());
              }}/>
        </label>) : null}
      <label htmlFor="discussion-view">
        {parent ? ("Reply to @" + parent.handle) : (perspectives ? "Argument and evidence" : "Your view")}
      </label>
      {parent ? (
        <blockquote>{parent.body}</blockquote>) : null}
      <textarea
        id="discussion-view"
        required={true}
        minLength={10}
        maxLength={titled ? (3995 - title.length) : 4000}
        placeholder={perspectives ? "State your argument and link to evidence." : "Write your view…"}
        value={body}
        onChange={function (e){
            setBody(e.target.value);
            setCommand(crypto.randomUUID());
          }}/>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-discussion-form__footer">
        <div className="st-cluster">
          <button
            className="st-primary-button"
            type="submit"
            disabled={api.busy || (body.trim().length < 10) || (titled && !title.trim())}>{api.busy ? "Submitting…" : "Post for review"}
          </button>
          {parent ? (
            <button
              type="button"
              className="st-secondary-button"
              disabled={api.busy}
              onClick={onCancel}>Cancel reply
            </button>) : null}
        </div>
        <small>Reviewed before publication · 10–4,000 characters</small>
      </div>
    </form>);
}

// statstrade-web.feature.civic.discussion/ViewText [25] 
export function ViewText({body}){
  return (
    <div className="st-discussion-prose">
      {(body || "").split(new RegExp("(https?://[^\\s]+)","g")).map(function (part,index){
        return part.match(new RegExp("^https?://")) ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer">{part}
          </a>) : part;
      })}
    </div>);
}

// statstrade-web.feature.civic.discussion/DiscussionVote [29] 
export function DiscussionVote({item,api,href}){
  let [score,setScore] = React.useState(item.votes || 0);
  let [choice,setChoice] = React.useState(item.my_vote || 0);
  React.useEffect(function (){
    setScore(item.votes || 0);
    setChoice(item.my_vote || 0);
  },[item.id,item.votes,item.my_vote]);
  let signIn = journey.signInHref(href.split("#")[0] + "#view-" + item.id);
  function control(direction,label,symbol){
    if(!api.actor){
      return (
        <a href={signIn} aria-label={"Sign in to " + label}>{symbol}</a>);
    }
    return (
      <button
        type="button"
        disabled={api.busy}
        aria-pressed={direction == choice}
        aria-label={label}
        onClick={function (){
            api.command({
              "op":"vote",
              "comment_id":item.id,
              "direction":(direction == choice) ? 0 : direction
            }).then(function (result){
              setScore(result.votes);
              setChoice(result.my_vote);
            }).catch(function (){
              null;
            });
          }}>{symbol}
      </button>);
  }
  return (
    <div
      className="st-discussion-vote"
      role="group"
      aria-label={item.parent_id ? "Comment votes" : "Perspective votes"}>
      {control(1,"upvote","↑")}
      <output aria-label="Vote score">{score}</output>
      {control(-1,"downvote","↓")}
    </div>);
}

// statstrade-web.feature.civic.discussion/ViewCard [45] 
export function ViewCard({item,original,replies,onReply,actor,href,perspectives,api}){
  let handle = item.handle || "member";
  let headline = !item.parent_id && (item.body || "").match(new RegExp("^## ([^\\n]+)\\n\\n"));
  let prose = headline ? item.body.slice(headline[0].length) : item.body;
  let votes = perspectives && api;
  return (
    <article
      className={"st-discussion-post" + (item.parent_id ? " st-discussion-post--reply" : "") + (votes ? " st-discussion-post--votable" : "")}
      id={"view-" + item.id}>
      {(votes && !item.parent_id) ? (
        <DiscussionVote item={item} api={api} href={href}/>) : (votes ? null : (
        <div className="st-discussion-post__avatar" aria-hidden={true}>{handle.slice(0,1).toUpperCase()}</div>))}
      <div className="st-discussion-post__main">
        <header className="st-discussion-post__byline">
          <a
            href={"/u/" + encodeURIComponent(handle)}
            className="st-discussion-post__author">{"@" + handle}
          </a>
          <a
            href={"#view-" + item.id}
            className="st-discussion-post__time">
            <time dateTime={item.created_at}>{dateLabel(item.created_at)}</time>
          </a>
        </header>
        {item.parent_id ? (
          <a
            className="st-discussion-reply-to"
            href={"#view-" + item.parent_id}>
            {"↳ Reply to " + (original ? ("@" + original.handle) : "an earlier view")}
          </a>) : null}
        {(!item.parent_id && (headline || perspectives)) ? (
          <h3>{headline ? headline[1] : ("Perspective by @" + handle)}</h3>) : null}
        <ViewText body={prose}/>
        <footer className="st-discussion-post__actions">
          {!item.parent_id ? (actor ? (
            <button
              type="button"
              onClick={function (){
                  onReply(item);
                }}>Reply
            </button>) : (
            <a
              href={journey.signInHref(href.split("#")[0] + "#view-" + item.id)}>Reply
            </a>)) : null}
          <a
            href={"#view-" + item.id}
            aria-label={"Permanent link to view by @" + handle}>Link
          </a>
          {((replies || 0) > 0) ? (
            <span>{replies + ((replies == 1) ? " reply" : " replies")}</span>) : null}
        </footer>
      </div>
      {(votes && item.parent_id) ? (
        <DiscussionVote item={item} api={api} href={href}/>) : null}
    </article>);
}

// statstrade-web.feature.civic.discussion/DiscussionContent [66] 
export function DiscussionContent({api,target,offset,setOffset,href,perspectives}){
  let [parent,setParent] = React.useState(null);
  let [notice,setNotice] = React.useState(null);
  let data = api.data;
  let comments = (data && data.comments) || [];
  let roots = comments.filter(function (item){
    return !item.parent_id || !comments.some(function (row){
      return row.id == item.parent_id;
    });
  });
  function reply(item){
    setParent(item);
    setNotice(null);
  }
  return (
    <section
      className="st-discussion"
      id={perspectives ? "public-debate" : "discussion"}
      aria-label={perspectives ? "Public debate" : "Discussion"}>
      {api.error ? (
        <p role="alert" className="st-notice">{api.error}</p>) : null}
      {(!data && !api.error) ? (
        <loading.LoadingBar/>) : null}
      {(data && !data.available) ? (
        <p className="st-muted-copy">Discussion unavailable.</p>) : null}
      {(data && data.available) ? (
        <React.Fragment>
          <div className="st-discussion-toolbar">
            <h2>
              {perspectives ? "Public debate" : ((data.count || 0) + ((data.count == 1) ? " view" : " views"))}
            </h2>
            {api.actor ? (
              <a
                href="#discussion-compose"
                className="st-secondary-button"
                onClick={function (){
                    setParent(null);
                  }}>{perspectives ? "Add a perspective" : "Add a view"}
              </a>) : (
              <a
                href={journey.signInHref(href)}
                className="st-secondary-button">
                {perspectives ? "Sign in to add a perspective" : "Sign in to add a view"}
              </a>)}
          </div>
          {notice ? (
            <p role="status" className="st-notice">{notice}</p>) : null}
          <div className="st-discussion-threads">
            {(comments.length == 0) ? (
              <p className="st-discussion-empty">
                {perspectives ? "No perspectives have been published yet." : "No published views yet."}
              </p>) : null}
            {roots.map(function (item){
              let replies = comments.filter(function (row){
                return row.parent_id == item.id;
              });
              return (
                <div className="st-discussion-thread" key={item.id}>
                  <ViewCard
                    item={item}
                    api={api}
                    actor={api.actor}
                    href={href}
                    onReply={reply}
                    perspectives={perspectives}
                    replies={replies.length}/>
                  {(replies.length > 0) ? (
                    <div className="st-discussion-thread__replies">
                      {replies.map(function (child){
                        return (
                          <ViewCard
                            key={child.id}
                            item={child}
                            original={item}
                            api={api}
                            actor={api.actor}
                            href={href}
                            onReply={reply}
                            perspectives={perspectives}/>);
                      })}
                    </div>) : null}
                </div>);
            })}
          </div>
          {((offset > 0) || data.has_more) ? (
            <nav
              className="st-discussion-pagination"
              aria-label="Discussion pages">
              <button
                type="button"
                className="st-secondary-button"
                disabled={api.busy || (offset == 0)}
                onClick={function (){
                    setParent(null);
                    setOffset(Math.max(0,offset - 50));
                  }}>Previous
              </button>
              <span>{"Page " + (1 + (offset / 50))}</span>
              <button
                type="button"
                className="st-secondary-button"
                disabled={api.busy || !data.has_more}
                onClick={function (){
                    setParent(null);
                    setOffset(offset + 50);
                  }}>Next
              </button>
            </nav>) : null}
          {api.actor ? (
            <ViewForm
              key={(parent && parent.id) || "new"}
              api={api}
              target={target}
              parent={parent}
              perspectives={perspectives}
              onCancel={function (){
                  setParent(null);
                }}
              onDone={function (){
                  setParent(null);
                  setNotice("Submitted for review.");
                }}/>) : null}
          {((data.mine || []).length > 0) ? (
            <details className="st-discussion-submissions">
              <summary>{"Your submissions · " + data.mine.length}</summary>
              {data.mine.map(function (item){
                return (
                  <article key={item.id}>
                    <span className="st-badge">{item.status}</span>
                    <ViewText body={item.body}/>
                    {item.review_note ? (
                      <p className="st-muted-copy">{item.review_note}</p>) : null}
                  </article>);
              })}
            </details>) : null}
        </React.Fragment>) : null}
    </section>);
}

// statstrade-web.feature.civic.discussion/DiscussionBody [98] 
export function DiscussionBody({topicId,issueId,perspectives}){
  let [offset,setOffset] = React.useState(0);
  let target = topicId ? {"topic_id":topicId} : {"issue_id":issueId};
  let api = hub.useKnowledge(Object.assign({"op":"discussion","offset":offset},target));
  let href = (topicId ? "/topics/" : "/research/") + (topicId || issueId) + (topicId ? (perspectives ? "/perspectives" : "/discussion") : (perspectives ? "#perspectives" : "#discussion"));
  return (
    <DiscussionContent
      api={api}
      target={target}
      offset={offset}
      setOffset={setOffset}
      href={href}
      perspectives={perspectives}/>);
}

// statstrade-web.feature.civic.discussion/Discussion [104] 
export function Discussion({topicId,issueId,perspectives}){
  let entry = React.useContext(auth.AuthEntryContext);
  return (
    <DiscussionBody
      key={((entry && entry.session && entry.session.user && entry.session.user.id) || "guest") + ":" + (topicId || issueId)}
      topicId={topicId}
      issueId={issueId}
      perspectives={perspectives}/>);
}

// statstrade-web.feature.civic.discussion/DiscussionPage [107] 
export function DiscussionPage(){
  let api = page_api.usePageApi("question");
  let question = api.data.question;
  let open = layout.useQuestionOpen(question,api.data.prospects || []);
  return (
    <section
      className="st-page st-user-page st-user-call-page st-topic-discussion-page">
      {(api.owner.status == "loading") ? (
        <loading.LoadingBar/>) : null}
      {api.error ? (
        <p role="alert">{api.error}</p>) : null}
      {question ? (
        <React.Fragment>
          <layout.TopicHeader question={question} open={open} view="discussion"/>
          <Discussion topicId={question.id}/>
        </React.Fragment>) : ((api.owner.status == "ready") ? (
        <section>
          <h1>Discussion unavailable</h1>
          <a href="/topics">Explore forecasts</a>
        </section>) : null)}
    </section>);
}

// statstrade-web.feature.civic.discussion/ReviewCard [116] 
export function ReviewCard({api,item}){
  let [note,setNote] = React.useState("");
  function review(decision){
    api.command({
      "op":"review_discussion",
      "comment_id":item.id,
      "revision":item.revision,
      "decision":decision,
      "note":note
    }).catch(function (){
      null;
    });
  }
  return (
    <article className="st-source-card">
      <div className="st-source-meta">
        <span>{item.status}</span>
        <span>{"@" + item.handle}</span>
        <span>{dateLabel(item.created_at)}</span>
      </div>
      <h3>{item.topic_title || item.target_title}</h3>
      <p className="st-discussion-text">{item.body}</p>
      <label>
        Review note
        <input
          maxLength={2000}
          value={note}
          onChange={function (e){
              setNote(e.target.value);
            }}/>
      </label>
      <div className="st-content-actions">
        {!(item.status == "approved") ? (
          <button
            className="st-primary-button"
            disabled={api.busy}
            onClick={function (){
                review("approve");
              }}>Approve view
          </button>) : null}
        {(item.status == "pending") ? (
          <button
            className="st-secondary-button"
            disabled={api.busy}
            onClick={function (){
                review("reject");
              }}>Reject view
          </button>) : null}
        {(item.status == "approved") ? (
          <button
            className="st-secondary-button"
            disabled={api.busy}
            onClick={function (){
                review("remove");
              }}>Remove view
          </button>) : null}
      </div>
    </article>);
}

// statstrade-web.feature.civic.discussion/DiscussionManager [127] 
export function DiscussionManager(){
  let [status,setStatus] = React.useState("pending");
  let api = hub.useKnowledge({"op":"discussion_snapshot","status":status},true);
  return (
    <section>
      <div className="st-knowledge-heading">
        <div>
          <h2>Discussion review</h2>
          <p>Review community views before they appear publicly.</p>
        </div>
      </div>
      <label>
        View status
        <select
          value={status}
          onChange={function (e){
              setStatus(e.target.value);
            }}>
          {["pending","approved","rejected","removed"].map(function (value){
            return (
              <option key={value} value={value}>{value}</option>);
          })}
        </select>
      </label>
      {api.error ? (
        <p role="alert">{api.error}</p>) : null}
      {(api.data && (api.data.comments.length == 0)) ? (
        <p className="st-muted-copy">No views in this queue.</p>) : null}
      {((api.data && api.data.comments) || []).map(function (item){
        return (
          <ReviewCard key={item.id + item.revision} item={item} api={api}/>);
      })}
    </section>);
}