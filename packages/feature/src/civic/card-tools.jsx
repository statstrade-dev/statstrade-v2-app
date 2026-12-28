import {BookOpen,CalendarDays,MessageSquare,Share2,TrendingUp,X} from '@tamagui/lucide-icons'

import React from 'react'

import Link from 'next/link'

import * as T from 'tamagui'

// statstrade-web.feature.civic.card-tools/ActionIcon [3] 
export function ActionIcon({name}){
  let component = {
    "forecast":TrendingUp,
    "evidence":MessageSquare,
    "reading":BookOpen,
    "share":Share2,
    "close":X,
    "calendar":CalendarDays
  }[name];
  return React.createElement(component,{"size":17,"strokeWidth":1.7,"aria-hidden":true});
}

// statstrade-web.feature.civic.card-tools/safeLink [6] 
export function safeLink(link){
  try{
    let u = new URL(link.href,"https://statstrade.com.au");
    return ["http:","https:"].includes(u.protocol) && !u.username && !u.password;
  }
  catch(e){
    return false;
  }
}

// statstrade-web.feature.civic.card-tools/ReadingLink [11] 
export function ReadingLink({link}){
  return link.href.startsWith("/") ? (
    <Link href={link.href} prefetch={false} title={link.title}>{link.title}</Link>) : (
    <a
      href={link.href}
      title={link.title}
      target="_blank"
      rel="noopener noreferrer">{link.title}
    </a>);
}

// statstrade-web.feature.civic.card-tools/Popover [13] 
export function Popover({label,children,trigger}){
  let [open,setOpen] = React.useState(false);
  let triggerRef = React.useRef(null);
  let suppressFocus = React.useRef(false);
  let [theme,setTheme] = React.useState("light");
  function changeOpen(value){
    if(value && triggerRef.current){
      let shell = triggerRef.current.closest(".st-vl");
      setTheme((shell && shell.dataset.theme) || "light");
    }
    setOpen(value);
  }
  return (
    <T.Popover
      open={open}
      onOpenChange={changeOpen}
      hoverable={{"delay":{"open":150,"close":150}}}
      placement="top">
      <T.Popover.Trigger asChild={true}>
        <button
          type="button"
          aria-label={label}
          aria-expanded={open}
          ref={triggerRef}
          onFocus={function (event){
              if(!suppressFocus.current && event.currentTarget.matches(":focus-visible")){
                changeOpen(true);
              }
            }}
          onKeyDown={function (e){
              if(e.key == "Escape"){
                setOpen(false);
              }
            }}>{trigger}
        </button>
      </T.Popover.Trigger>
      <T.Popover.Content
        role="dialog"
        data-theme={theme}
        onCloseAutoFocus={function (e){
            e.preventDefault();
          }}
        maxHeight="70vh"
        aria-label={label}
        maxWidth={320}
        overflow="auto"
        borderColor="$borderColor"
        borderWidth={1}
        className="st-vl st-card-popover"
        padding={16}
        zIndex={100000}
        trapFocus={false}
        onKeyDown={function (e){
            if(e.key == "Escape"){
              setOpen(false);
              suppressFocus.current = true;
              if(triggerRef.current){
                triggerRef.current.focus();
              }
              queueMicrotask(function (){
                suppressFocus.current = false;
              });
            }
          }}
        backgroundColor="$background"
        onOpenAutoFocus={function (e){
            e.preventDefault();
          }}>
        <header className="st-card-popover__header">
          <strong>{label}</strong>
          <button
            type="button"
            className="st-card-popover__close"
            aria-label="Close popup"
            onClick={function (){
                setOpen(false);
                suppressFocus.current = true;
                if(triggerRef.current){
                  triggerRef.current.focus();
                }
                queueMicrotask(function (){
                  suppressFocus.current = false;
                });
              }}><ActionIcon name="close"/>
          </button>
        </header>
        <div className="st-card-popover__body">{children}</div>
      </T.Popover.Content>
    </T.Popover>);
}

// statstrade-web.feature.civic.card-tools/Share [29] 
export function Share({href,title}){
  let [message,setMessage] = React.useState("");
  React.useEffect(function (){
    if(message == "Link copied"){
      let timer = setTimeout(function (){
        setMessage("");
      },2500);
      return function (){
        clearTimeout(timer);
      };
    }
  },[message]);
  return (
    <span className="st-card-share">
      <button
        type="button"
        title="Share"
        aria-label="Share public link"
        onClick={async function (){
            let url = new URL(href,"https://statstrade.com.au").href;
            try{
              if(navigator.share){
                await navigator.share({"title":title,"url":url});
              }
              else if(navigator.clipboard && navigator.clipboard.writeText){
                await navigator.clipboard.writeText(url);
                setMessage("Link copied");
              }
              else{
                setMessage(url);
              }
            }
            catch(e){
              if(!(e.name == "AbortError")){
                setMessage(url);
              }
            }
          }}><ActionIcon name="share"/>
      </button>
      {message ? (
        <span className="st-card-share__message" role="status">
          {message}
          <button
            type="button"
            aria-label="Dismiss share message"
            onClick={function (){
                setMessage("");
              }}>×
          </button>
        </span>) : null}
    </span>);
}

// statstrade-web.feature.civic.card-tools/ScopeIndicator [41] 
export function ScopeIndicator({geography}){
  let local = (geography || []).filter(function (area){
    return !(area.kind == "country");
  });
  if(local.length == 0){
    return null;
  }
  let councils = local.filter(function (area){
    return area.kind == "council";
  });
  let states = local.filter(function (area){
    return ["state","territory"].includes(area.kind);
  });
  let label = (councils.length > 0) ? ((councils.length == 1) ? "Council" : (councils.length + " councils")) : ((states.length == 1) ? states[0].id : ((states.length > 1) ? (states.length + " states") : "Local"));
  let detail = local.map(function (area){
    return area.title + (((area.kind == "council") && area.state_title) ? (", " + area.state_title) : "");
  }).join("; ");
  return (
    <span
      className="st-card-scope"
      data-kind={(councils.length > 0) ? "council" : "state"}
      title={detail}
      aria-label={label + " topic: " + detail}>{label}
    </span>);
}

// statstrade-web.feature.civic.card-tools/SourceCoverage [49] 
export function SourceCoverage({geography}){
  if((geography || []).length == 0){
    return null;
  }
  return (
    <section className="st-source-coverage" aria-label="Topic coverage">
      <strong>Coverage</strong>
      <ul>
        {geography.map(function (area){
          return (
            <li key={area.id}>
              <Link
                href={"/areas/" + encodeURIComponent(area.id)}
                prefetch={false}>{area.title}
              </Link>
              <small>
                {((area.kind == "council") ? "Council" : ((area.kind == "territory") ? "Territory" : ((area.kind == "state") ? "State" : ((area.kind == "country") ? "National" : "Area")))) + (((area.kind == "council") && area.state_title) ? (" · " + area.state_title) : "")}
              </small>
            </li>);
        })}
      </ul>
    </section>);
}

// statstrade-web.feature.civic.card-tools/Reading [56] 
export function Reading({reading,moreHref,geography,label = "Sources"}){
  let links = ((reading && reading.links) || []).filter(safeLink);
  let count = (reading && reading.total_count) || links.length;
  return (
    <Popover
      label={label}
      trigger={(
          <span className="st-card-reading-trigger"><ActionIcon name="reading"/><span>{count}</span></span>)}>
      <SourceCoverage geography={geography}/>
      {(links.length == 0) ? (
        <p>No sources linked yet.</p>) : null}
      <ul>
        {links.map(function (link,index){
          return (
            <li key={index}>
              <ReadingLink link={link}/>
              <small>
                {((link.kind == "article") ? "Article" : ((link.kind == "topic") ? "Topic" : "Source")) + (link.publisher ? (" · " + link.publisher) : "") + (link.published_at ? (" · " + link.published_at) : "")}
              </small>
            </li>);
        })}
      </ul>
      {(moreHref && (count > links.length)) ? (
        <Link href={moreHref} prefetch={false}>All sources →</Link>) : null}
    </Popover>);
}