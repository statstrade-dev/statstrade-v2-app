import React from 'react'

import * as router from 'next/router'

import Head from 'next/head'

import Link from 'next/link'

import {ArrowLeft,ArrowUpRight,Instagram} from '@tamagui/lucide-icons'

import ClanInbox from '@statstrade/feature/clans/inbox.jsx'

import * as T from 'tamagui'

import * as information from '@statstrade/feature/site/information.jsx'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as categories from '@statstrade/feature/civic/category-catalogue.jsx'

import * as coverage from '@statstrade/feature/civic/coverage-filters.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as coverage_search from '@statstrade/feature/visual/coverage-search.jsx'

import * as global from '@statstrade/edge/global-store.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

// statstrade-web.feature.visual.shell/StylesheetHref [20] 
export var StylesheetHref = "/visual-language.css?v=0ce3ebf7cf5e";

// statstrade-web.feature.visual.shell/ShellContext [21] 
export var ShellContext = React.createContext(null);

// statstrade-web.feature.visual.shell/RouteDesigns [22] 
export var RouteDesigns = {
  "/topics/[topic_id]/discussion":{"mode":"participant","title":"Discussion"},
  "/about/privacy":{
    "mode":"document",
    "title":"Privacy",
    "reference":"shared editorial foundations"
  },
  "/account/register":{
    "mode":"auth",
    "title":"Create account",
    "reference":"shared foundations"
  },
  "/about/cookies":{
    "mode":"document",
    "title":"Cookies",
    "reference":"shared editorial foundations"
  },
  "/design/atelier":{"mode":"participant","title":"Atelier gallery"},
  "/about/pricing":{
    "mode":"document",
    "title":"Pricing",
    "reference":"/brand/settings/billing"
  },
  "/site/about-us":{"mode":"document","title":"About Us"},
  "/admin/analytics":{
    "mode":"organisation",
    "title":"Analytics",
    "reference":"/brand/insights"
  },
  "/admin/reputation/budgets":{
    "mode":"organisation",
    "title":"Reward budgets",
    "reference":"/brand/rewards"
  },
  "/areas":{"mode":"participant","title":"States & councils"},
  "/site/get-involved":{"mode":"document","title":"Get Involved"},
  "/":{"mode":"participant","title":"Today","reference":"/www"},
  "/account/wallet":{"mode":"participant","title":"Wallet & reputation"},
  "/newsroom":{
    "mode":"participant",
    "title":"Published reporting",
    "reference":"/www#evidence"
  },
  "/account/preferences":{"mode":"participant","title":"My district"},
  "/research/[issue_id]":{
    "mode":"participant",
    "title":"Storyline briefing",
    "reference":"/user/campaign/[id]"
  },
  "/admin/billing":{
    "mode":"organisation",
    "title":"Billing",
    "reference":"/brand/settings/billing"
  },
  "/reputation/design":{
    "mode":"preview",
    "title":"Reputation design preview",
    "reference":"/brand/rewards"
  },
  "/topics/[topic_id]/sources":{"mode":"participant","title":"Sources"},
  "/admin/editorial/preview/[import_id]":{"mode":"participant","title":"Private reader preview"},
  "/admin/editorial":{
    "mode":"organisation",
    "title":"Content management",
    "reference":"/organization/stories"
  },
  "/account/reset-password":{"mode":"auth","title":"Reset password"},
  "/admin/tokens":{
    "mode":"organisation",
    "title":"Points & playables",
    "reference":"/brand/rewards"
  },
  "/admin/markets":{
    "mode":"organisation",
    "title":"Prediction questions",
    "reference":"/organization/questions"
  },
  "/site/faq":{"mode":"document","title":"FAQ"},
  "/account/profile":{
    "mode":"participant",
    "title":"Your profile",
    "reference":"/user/profile"
  },
  "/topics/[topic_id]/perspectives":{"mode":"participant","title":"Perspectives"},
  "/admin":{
    "mode":"organisation",
    "title":"Overview",
    "reference":"/organization"
  },
  "/topics/[topic_id]":{
    "mode":"participant",
    "title":"Prediction question",
    "reference":"/user/call/[id]"
  },
  "/newsroom/[publication_id]":{
    "mode":"participant",
    "title":"Published article",
    "reference":"/www#evidence"
  },
  "/account":{"mode":"participant","title":"Your account"},
  "/admin/reputation":{
    "mode":"organisation",
    "title":"Reputation & rewards",
    "reference":"/brand/rewards"
  },
  "/account/sign-in":{
    "mode":"auth",
    "title":"Sign in",
    "reference":"shared foundations"
  },
  "/account/connections":{"mode":"participant","title":"Connected accounts"},
  "/account/forgot-password":{
    "mode":"auth",
    "title":"Account recovery",
    "reference":"shared foundations"
  },
  "/about/terms":{
    "mode":"document",
    "title":"Terms",
    "reference":"shared editorial foundations"
  },
  "/about/features":{
    "mode":"document",
    "title":"Features",
    "reference":"shared editorial foundations"
  },
  "/admin/invite":{
    "mode":"organisation",
    "title":"Team & invitations",
    "reference":"/organization/team"
  },
  "/admin/campaigns":{
    "mode":"organisation",
    "title":"Campaigns",
    "reference":"/brand/campaigns"
  },
  "/u/[handle]":{
    "mode":"participant",
    "title":"Public profile",
    "reference":"/user/person/[handle]"
  },
  "/topics":{
    "mode":"participant",
    "title":"Forecasts",
    "reference":"/user/discover"
  },
  "/topics/[topic_id]/market":{
    "mode":"participant",
    "title":"Market data",
    "reference":"/user/call/[id]"
  },
  "/areas/[area_id]":{"mode":"participant","title":"Local coverage"},
  "/admin/settings":{
    "mode":"organisation",
    "title":"Settings",
    "reference":"/organization/settings"
  },
  "/account/activity":{
    "mode":"participant",
    "title":"My activity",
    "reference":"/user/record"
  },
  "/research":{
    "mode":"participant",
    "title":"Storylines",
    "reference":"/user/discover"
  }
};

// statstrade-web.feature.visual.shell/ParticipantLinks [65] 
export var ParticipantLinks = [
  {"href":"/","label":"Dashboard","icon":"newspaper"},
  {"href":"/research","label":"Research","icon":"menu_book"},
  {"href":"/?view=all","label":"All","icon":"newspaper"},
  {
  "href":"/?view=all&category=politics",
  "label":"Politics",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=economy",
  "label":"Economy",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=business",
  "label":"Business",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=housing",
  "label":"Housing",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=infrastructure",
  "label":"Infrastructure",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=energy",
  "label":"Energy",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=health",
  "label":"Health",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=education",
  "label":"Education",
  "icon":"explore"
},
  {
  "href":"/?view=all&category=environment",
  "label":"Environment",
  "icon":"explore"
}
];

// statstrade-web.feature.visual.shell/PersonalLinks [78] 
export var PersonalLinks = [
  {"href":"/account","label":"Account overview","icon":"person"},
  {
  "href":"/account/connections",
  "label":"Connected accounts",
  "icon":"link"
},
  {"href":"/?view=for-you","label":"For you","icon":"person"},
  {
  "href":"/?view=following",
  "label":"Following",
  "icon":"bookmark"
},
  {
  "href":"/account/wallet",
  "label":"Wallet & reputation",
  "icon":"account_balance_wallet"
},
  {
  "href":"/account/activity",
  "label":"My activity",
  "icon":"history"
},
  {
  "href":"/account/preferences",
  "label":"Areas & interests",
  "icon":"location_on"
},
  {"href":"/account/profile","label":"Profile","icon":"person"}
];

// statstrade-web.feature.visual.shell/OrganisationLinks [86] 
export var OrganisationLinks = [
  {
  "href":"/admin/editorial",
  "label":"Content management",
  "icon":"edit_note"
},
  {"href":"/admin","label":"Overview","icon":"dashboard"},
  {
  "href":"/admin/campaigns",
  "label":"Campaigns",
  "icon":"folder_open"
},
  {
  "href":"/admin/markets",
  "label":"Prediction questions",
  "icon":"query_stats"
},
  {
  "href":"/admin/tokens",
  "label":"Points & playables",
  "icon":"toll"
},
  {
  "href":"/admin/reputation",
  "label":"Reputation & rewards",
  "icon":"workspace_premium"
},
  {
  "href":"/admin/reputation/budgets",
  "label":"Reward budgets",
  "icon":"account_balance_wallet"
},
  {
  "href":"/admin/invite",
  "label":"Team & invitations",
  "icon":"groups"
},
  {
  "href":"/admin/analytics",
  "label":"Analytics",
  "icon":"monitoring"
},
  {
  "href":"/admin/billing",
  "label":"Billing",
  "icon":"credit_card"
},
  {"href":"/admin/settings","label":"Settings","icon":"settings"}
];

// statstrade-web.feature.visual.shell/designFor [98] 
export function designFor(routeKey){
  return RouteDesigns[routeKey] || {
    "mode":"document",
    "title":"statstrade.com.au",
    "reference":"shared foundations"
  };
}

// statstrade-web.feature.visual.shell/activeLink [100] 
export function activeLink(href,path){
  let clean = (path || "").split("#")[0];
  let base = clean.split("?")[0];
  if(href.includes("?")){
    let wanted = new URL(href,"http://statstrade.local");
    let current = new URL(clean,"http://statstrade.local");
    return ((current.pathname == "/") || (current.pathname == "/research") || current.pathname.startsWith("/areas/")) && (wanted.searchParams.get("category") == current.searchParams.get("category")) && ((current.searchParams.get("view") || "all") == (wanted.searchParams.get("view") || "all"));
  }
  if((href == "/admin") && clean.includes("?create=1")){
    return false;
  }
  return (href == base) || ((href == "/newsroom") && base.startsWith("/newsroom/")) || ((href == "/topics") && base.startsWith("/topics/")) || ((href == "/research") && base.startsWith("/research/"));
}

// statstrade-web.feature.visual.shell/Icon [112] 
export function Icon({name}){
  return (
    <span className="st-material-icon" aria-hidden={true}>{name}</span>);
}

// statstrade-web.feature.visual.shell/NavLink [113] 
export function NavLink({item,path,collapsed,close}){
  let active = activeLink(item.href,path);
  let target = item.href;
  if(item.href.startsWith("/?view=all")){
    let current = new URL(path || "/","http://statstrade.local");
    let next = new URL(item.href,"http://statstrade.local");
    ["q","region","focus","state","council"].forEach(function (key){
      if(current.searchParams.get(key)){
        next.searchParams.set(key,current.searchParams.get(key));
      }
    });
    target = ((((current.pathname == "/research") || current.pathname.startsWith("/areas/")) ? current.pathname : "/") + "?" + next.searchParams.toString());
  }
  return (
    <Link
      href={target}
      prefetch={false}
      className={"st-app-shell__nav-link" + (active ? " active" : "")}
      title={collapsed ? item.label : null}
      aria-label={item.label}
      aria-current={active ? "page" : null}
      onClick={close}><span>{item.label}</span>
    </Link>);
}

// statstrade-web.feature.visual.shell/Shell [125] 
export function Shell({routeKey,children}){
  let design = designFor(routeKey);
  let route = router.useRouter();
  let entry = React.useContext(auth.AuthEntryContext);
  let [brand,setBrand] = global.useStore(["context","organisation"]);
  let categoryRows = categories.useCategories();
  let [isStaff,setStaff] = React.useState(false);
  let [workspaces,setWorkspaces] = React.useState([]);
  let [dark,setDark] = React.useState(false);
  let [collapsed,setCollapsed] = React.useState(false);
  let [mobile,setMobile] = React.useState(false);
  let [small,setSmall] = React.useState(false);
  let [account,setAccount] = React.useState(false);
  let [searchOpen,setSearchOpen] = React.useState(false);
  let [search,setSearch] = React.useState("");
  let [error,setError] = React.useState(null);
  let focusReturn = React.useRef(null);
  let signedIn = Boolean(entry && entry.authenticated);
  let org = design.mode == "organisation";
  let siteView = (routeKey || "").startsWith("/site/");
  let compact = ["auth","document","preview"].includes(design.mode);
  let topicView = (routeKey || "").startsWith("/topics/");
  let issueView = (routeKey || "").startsWith("/research/");
  let selected = workspaces.find(function (row){
    return brand && (row.id == brand.id);
  });
  let participantLinks = [{"href":"/?view=all","label":"All","icon":"newspaper"}].concat(categoryRows.map(function (category){
    return {
      "href":"/?view=all&category=" + encodeURIComponent(category.slug || coverage.slug(category.name)),
      "label":category.name,
      "icon":"explore"
    };
  }));
  let links = org ? ((signedIn && isStaff) ? OrganisationLinks : []) : participantLinks;
  let context = React.useMemo(function (){
    return {"setWorkspaces":setWorkspaces,"setStaff":setStaff};
  },[]);
  React.useEffect(function (){
    let active = document.querySelector(".st-atelier-mastnav [aria-current=page]");
    if(active){
      active.scrollIntoView({"block":"nearest","inline":"nearest"});
    }
  },[route.asPath]);
  function close(){
    setMobile(false);
    setSearchOpen(false);
    setAccount(false);
  }
  React.useEffect(function (){
    if(!signedIn){
      setAccount(false);
    }
  },[signedIn]);
  React.useEffect(function (){
    setDark(localStorage.getItem("statstrade-home-theme") == "dark");
    setCollapsed(localStorage.getItem("st-sidebar-collapsed") == "true");
    let media = window.matchMedia("(max-width: 64rem)");
    let resize = function (){
      setSmall(media.matches);
    };
    resize();
    media.addEventListener("change",resize);
    return function (){
      media.removeEventListener("change",resize);
    };
  },[]);
  React.useEffect(function (){
    setMobile(false);
    setSearchOpen(false);
    setSearch(((typeof route.query.q) == "string") ? route.query.q : "");
  },[route.asPath,route.query.q]);
  React.useEffect(function (){
    setWorkspaces([]);
    setStaff(false);
  },[entry && entry.entry && entry.entry.scope]);
  React.useEffect(function (){
    let dialog = (mobile && small) ? document.getElementById("st-navigation") : null;
    let oldOverflow = document.body.style.overflow;
    if(dialog){
      document.body.style.overflow = "hidden";
      let first = dialog.querySelector("input") || dialog.querySelector("button,a[href],select");
      if(first){
        first.focus();
      }
    }
    let keydown = function (event){
      if(mobile && (event.key == "Escape")){
        close();
        if(focusReturn.current){
          focusReturn.current.focus();
        }
      }
      if(dialog && (event.key == "Tab")){
        let focusable = Array.from(dialog.querySelectorAll(
          "a[href]:not([tabindex='-1']),button:not([disabled]),input,select,[tabindex='0']"
        )).filter(function (element){
          return !(null == element.offsetParent);
        });
        let first = focusable[0];
        let last = focusable[focusable.length - 1];
        if(event.shiftKey && (document.activeElement == first)){
          event.preventDefault();
          last.focus();
        }
        if(!event.shiftKey && (document.activeElement == last)){
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown",keydown);
    return function (){
      document.removeEventListener("keydown",keydown);
      document.body.style.overflow = oldOverflow;
    };
  },[mobile,small,compact]);
  if(design.mode == "newspaper"){
    return children;
  }
  return (
    <ShellContext.Provider value={context}>
      <div
        className="st-vl st-app st-app-shell"
        data-theme={dark ? "dark" : "light"}
        data-mode={design.mode}
        data-sidebar-collapsed={collapsed}>
        <Head>
          <title>{design.title + " · statstrade.com.au"}</title>
          <link
            key="statstrade-visual-language"
            rel="stylesheet"
            href={StylesheetHref}/>
        </Head>
        <a className="st-skip-link" href="#st-main">Skip to content</a>
        <header className="st-app-shell__header">
          <div className="st-app-shell__header-start">
            {(topicView || issueView) ? (
              <Link
                href={coverage.browseReturn(route.query.returnTo) || (issueView ? "/research" : "/topics")}
                prefetch={false}
                className="st-header-back"
                aria-label={issueView ? "Back to storylines" : "Back to forecasts"}
                title={issueView ? "Back to storylines" : "Back to forecasts"}><ArrowLeft size={20} aria-hidden={true}/>
              </Link>) : null}
            {!compact ? (
              <button
                type="button"
                className="st-app-shell__mobile-menu"
                aria-label="Open navigation"
                aria-controls="st-navigation"
                aria-expanded={mobile}
                onClick={function (event){
                    focusReturn.current = event.currentTarget;
                    setMobile(true);
                  }}><Icon name="menu"/>
              </button>) : null}
            <Link
              className="st-app-shell__header-brand"
              href="/"
              aria-label="Statstrade Australia home">
              <img
                className="st-app-shell__header-mark"
                src={dark ? "/statstrade-mark-dark.svg" : "/statstrade-mark.svg"}
                alt=""
                width={28}
                height={29}/>
              <span><strong>Statstrade</strong><small>AUSTRALIA</small></span>
            </Link>
          </div>
          {siteView ? (
            <information.SiteNavigation path={routeKey}/>) : (!org ? (
            <nav className="st-atelier-mastnav" aria-label="News navigation">
              {participantLinks.map(function (item){
                return (
                  <NavLink key={item.href} item={item} path={route.asPath} close={close}/>);
              })}
            </nav>) : null)}
          {!compact ? (
            <coverage_search.CoverageSearch
              setQuery={setSearch}
              open={searchOpen}
              setOpen={function (value){
                  setSearchOpen(value);
                  if(value){
                    setMobile(false);
                    setAccount(false);
                  }
                }}
              clearFilter={function (key){
                  let next = coverage_search.clearSearchFilter(route.query,key);
                  close();
                  route.push({"pathname":route.pathname,"query":next});
                }}
              choose={function (href){
                  close();
                  route.push(href);
                }}
              region={((typeof route.query.region) == "string") ? route.query.region : ""}
              preview={routeKey == "/design/atelier"}
              query={search}
              subject={((typeof route.query.subject) == "string") ? route.query.subject : ""}
              clearFilters={function (){
                  let next = coverage_search.clearSearchParams(route.query);
                  setSearch("");
                  close();
                  route.push({"pathname":route.pathname,"query":next});
                }}/>) : null}
          <div className="st-app-shell__header-context">
            <span className="st-app-shell__header-context-label">{org ? "Staff workspace" : "Australia"}</span>
            <strong>{(org && selected && selected.title) || design.title}</strong>
          </div>
          <div className="st-app-shell__header-tools">
            {(signedIn && entry.session && entry.session.user) ? (
              <ClanInbox
                key={entry.session.user.id}
                actor={entry.session.user.id}
                token={entry.session.access_token}
                topic={topicView ? route.query.topic_id : null}/>) : null}
            <button
              className="st-secondary-button"
              type="button"
              aria-label="Toggle colour theme"
              aria-pressed={dark}
              onClick={function (){
                  setDark(!dark);
                  localStorage.setItem("statstrade-home-theme",dark ? "light" : "dark");
                }}><Icon name={dark ? "light_mode" : "dark_mode"}/>
            </button>
            {signedIn ? (
              <div className="st-account">
                <button
                  type="button"
                  className="st-secondary-button"
                  aria-expanded={account}
                  aria-controls="st-account-menu"
                  onClick={function (){
                      setAccount(!account);
                    }}>Account
                </button>
                {account ? (
                  <nav
                    id="st-account-menu"
                    className="st-account-menu"
                    aria-label="Your account"
                    onKeyDown={function (event){
                        if(event.key == "Escape"){
                          setAccount(false);
                          event.currentTarget.previousElementSibling.focus();
                        }
                      }}>
                    {PersonalLinks.map(function (item){
                      return (
                        <NavLink key={item.href} item={item} path={route.asPath} close={close}/>);
                    })}
                    <button
                      className="st-secondary-button"
                      type="button"
                      onClick={async function (){
                          try{
                            let result = await auth.signOut(null,{});
                            if(result.error){
                              throw result.error;
                            }
                            route.push("/");
                          }
                          catch(e){
                            setError(e.message || "Unable to sign out.");
                          }
                        }}>Sign out
                    </button>
                  </nav>) : null}
              </div>) : (
              <Link
                className="st-primary-button"
                href={journey.signInHref(
                    ((typeof window) == "undefined") ? "/" : (window.location.pathname + window.location.search + window.location.hash)
                  )}
                prefetch={false}>Sign in
              </Link>)}
          </div>
        </header>
        {compact ? null : (
          <React.Fragment>
            {(small && mobile) ? (
              <button
                className="st-app-shell__backdrop st-app-shell__backdrop--visible"
                aria-label="Close navigation backdrop"
                tabIndex={-1}
                onClick={close}/>) : null}
            <aside
              id="st-navigation"
              className={"st-app-shell__sidebar" + (mobile ? " st-app-shell__sidebar--open" : "")}
              role={(small && mobile) ? "dialog" : "complementary"}
              aria-label="Workspace navigation"
              aria-modal={(small && mobile) ? true : null}
              aria-hidden={small && !mobile}>
              <div className="st-app-shell__sidebar-inner">
                <div className="st-app-shell__sidebar-heading">
                  <a
                    className="st-app-shell__sidebar-brand"
                    href={org ? "/admin" : "/"}
                    aria-label={org ? "Editorial workspace" : "statstrade.com.au home"}>
                    <img
                      className="st-app-shell__sidebar-mark"
                      src={dark ? "/statstrade-mark-dark.svg" : "/statstrade-mark.svg"}
                      alt=""
                      width={48}
                      height={48}/>
                  </a>
                  {(mobile && small) ? (
                    <button
                      type="button"
                      className="st-secondary-button"
                      onClick={function (){
                          close();
                          if(focusReturn.current){
                            focusReturn.current.focus();
                          }
                        }}>Close navigation
                    </button>) : null}
                </div>
                {(org && signedIn) ? (
                  <label className="st-workspace-select">
                    Workspace
                    <select
                      aria-label="Workspace"
                      value={(selected && selected.id) || ""}
                      disabled={workspaces.length == 0}
                      onChange={function (event){
                          let row = workspaces.find(function (row){
                            return row.id == event.target.value;
                          });
                          if(row && ((0 == document.querySelectorAll(".st-settings [data-dirty=true]").length) || window.confirm("Discard unsaved settings changes?"))){
                            setBrand(row);
                          }
                        }}>
                      <option value="">Select a workspace</option>
                      {workspaces.map(function (row){
                        return (
                          <option key={row.id} value={row.id}>{row.title}</option>);
                      })}
                    </select>
                  </label>) : null}
                <p className="st-app-shell__nav-label">{org ? "Organisation operations" : "Explore"}</p>
                <nav
                  className="st-app-shell__nav"
                  aria-label="Primary navigation">
                  {links.map(function (item){
                    return (
                      <NavLink
                        key={item.href}
                        item={item}
                        path={route.asPath}
                        collapsed={collapsed}
                        close={close}/>);
                  })}
                </nav>
                {org ? (
                  <nav className="st-app-shell__nav" aria-label="Other workspaces">
                    <NavLink
                      item={{"href":"/","label":"Public platform","icon":"newspaper"}}
                      path={route.asPath}
                      collapsed={collapsed}
                      close={close}/>
                  </nav>) : null}
                {(!org && signedIn && isStaff) ? (
                  <nav
                    className="st-app-shell__nav st-civic-staff-link"
                    aria-label="Staff tools">
                    <NavLink
                      item={{
                          "href":"/admin/editorial",
                          "label":"Content management",
                          "icon":"edit_note"
                        }}
                      path={route.asPath}
                      collapsed={collapsed}
                      close={close}/>
                  </nav>) : null}
                <button
                  className="st-app-shell__collapse"
                  type="button"
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  onClick={function (){
                      setCollapsed(!collapsed);
                      localStorage.setItem("st-sidebar-collapsed",collapsed ? "false" : "true");
                    }}>
                  <Icon name={collapsed ? "left_panel_open" : "left_panel_close"}/>
                  {collapsed ? null : (
                    <span>Collapse sidebar</span>)}
                </button>
              </div>
            </aside>
          </React.Fragment>)}
        <main
          className="st-app-shell__main"
          id="st-main"
          tabIndex={-1}
          inert={mobile && small}>
          {error ? (
            <p role="alert" className="st-notice">{error}</p>) : null}
          <T.Theme name={dark ? "dark" : "light"}>{children}</T.Theme>
        </main>
        <footer className="st-app-shell__footer">
          <div className="st-footer-main">
            <Link
              className="st-footer-brand"
              href="/"
              aria-label="Statstrade home">
              <img
                src={dark ? "/statstrade-mark-teal-dark.svg" : "/statstrade-mark-teal.svg"}
                alt=""
                width={28}
                height={28}/>
            </Link>
            <nav className="st-footer-links" aria-label="Footer navigation">
              <Link href="/site/about-us">About Us</Link>
              <Link href="/site/faq">FAQ</Link>
              <Link href="/site/get-involved">Get Involved</Link>
            </nav>
            <a
              className="st-footer-instagram"
              href="https://www.instagram.com/statstrade.com.au/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow statstrade.com.au on Instagram (opens in a new tab)">
              <Instagram size={19} color="currentColor" aria-hidden={true}/>
              <span>Instagram<small>@statstrade.com.au</small></span>
              <ArrowUpRight size={16} color="currentColor" aria-hidden={true}/>
            </a>
          </div>
          <div className="st-footer-bottom">
            <small>{"© " + new Date().getFullYear() + " Statstrade"}</small>
            <nav className="st-footer-legal" aria-label="Legal">
              <Link href="/about/privacy">Privacy</Link>
              <Link href="/about/terms">Terms</Link>
              <Link href="/about/cookies">Cookies</Link>
            </nav>
          </div>
        </footer>
      </div>
    </ShellContext.Provider>);
}

// statstrade-web.feature.visual.shell/BrandBoundary [267] 
export function BrandBoundary({children}){
  let api = page_api.usePageApi("shell");
  let context = React.useContext(ShellContext);
  let route = router.useRouter();
  let [brand,setBrand] = global.useStore(["context","organisation"]);
  let [busy,setBusy] = React.useState(false);
  let [error,setError] = React.useState(null);
  let rows = api.data.organisations || [];
  let ready = api.owner.status == "ready";
  let selected = rows.find(function (row){
    return brand && (row.id == brand.id);
  });
  let rowsKey = JSON.stringify(rows);
  React.useEffect(function (){
    if(ready && context){
      context.setWorkspaces(rows);
    }
    if(ready && !selected && (rows.length > 0)){
      setBrand(rows[0]);
    }
  },[rowsKey,ready,brand && brand.id]);
  if(!ready){
    return (
      <section className="st-auth-gate">
        <p role={api.error ? "alert" : "status"}>{api.error || "Loading your workspaces…"}</p>
        {api.error ? (
          <button className="st-secondary-button" onClick={api.refresh}>Retry</button>) : null}
      </section>);
  }
  if((route.query.create == "1") || (rows.length == 0)){
    return (
      <section className="st-panel st-create-brand">
        <p className="st-kicker">Organisation / setup</p>
        <h1>Create organisation</h1>
        <form
          onSubmit={async function (event){
              event.preventDefault();
              setError(null);
              setBusy(true);
              let data = new FormData(event.currentTarget);
              try{
                let result = await api.mutations.organisation_create.mutateAsync({
                  "m":{
                          "name":String(data.get("name")).trim().toLowerCase(),
                          "title":String(data.get("title")).trim(),
                          "description":String(data.get("description")).trim()
                        }
                });
                let row = (result.data && result.data.o_org) || result.data;
                if(row && row.id){
                  setBrand(row);
                }
                route.replace("/admin");
              }
              catch(e){
                setError(e.message);
              }
              finally{
                setBusy(false);
              }
            }}>
          <label htmlFor="brand-name">Organisation ID</label>
          <input
            id="brand-name"
            name="name"
            required={true}
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9_]+"/>
          <label htmlFor="brand-title">Title</label>
          <input id="brand-title" name="title" required={true}/>
          <label htmlFor="brand-description">Description</label>
          <textarea id="brand-description" name="description"/>
          {error ? (
            <p role="alert">{error}</p>) : null}
          <button className="st-primary-button" type="submit" disabled={busy}>{busy ? "Creating…" : "Create organisation"}</button>
          {(rows.length > 0) ? (
            <Link className="st-secondary-button" href="/admin">Cancel</Link>) : null}
        </form>
      </section>);
  }
  if(!selected){
    return (
      <p role="status" className="st-page">Selecting your workspace…</p>);
  }
  return children;
}

// statstrade-web.feature.visual.shell/StaffBoundary [304] 
export function StaffBoundary({children}){
  let api = page_api.usePageApi("access");
  let context = React.useContext(ShellContext);
  React.useEffect(function (){
    if(context){
      context.setStaff(
        (api.owner.status == "ready") && (true == api.data.is_staff)
      );
    }
  },[api.owner.status,api.data.is_staff]);
  return children;
}