import Link from 'next/link'

import Head from 'next/head'

import 
  {ArrowUpRight,BookOpen,Instagram,MapPin,MessageSquare,Newspaper,TrendingUp}
 from '@tamagui/lucide-icons'

import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.site.information/Sections [3] 
export var Sections = [
  {"href":"/site/about-us","label":"About Us"},
  {"href":"/site/faq","label":"FAQ"},
  {"href":"/site/get-involved","label":"Get Involved"}
];

// statstrade-web.feature.site.information/SiteNavigation [4] 
export function SiteNavigation({path}){
  return (
    <nav className="st-site-nav" aria-label="About Statstrade">
      {Sections.map(function (item){
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={(item.href == path) ? "page" : null}>{item.label}
          </Link>);
      })}
    </nav>);
}

// statstrade-web.feature.site.information/Frame [6] 
export function Frame({title,description,path,children}){
  return (
    <article className="st-site-page">
      <Head>
        <title>{title + " · statstrade.com.au"}</title>
        <meta name="description" content={description} key="description"/>
        <link
          rel="canonical"
          href={"https://statstrade.com.au" + path}
          key="canonical"/>
      </Head>
      <header className="st-site-heading"><h1>{title}</h1><p>{description}</p></header>
      {children}
    </article>);
}

// statstrade-web.feature.site.information/PageIcon [11] 
export function PageIcon({name}){
  let icon = {
    "news":Newspaper,
    "evidence":BookOpen,
    "forecast":TrendingUp,
    "area":MapPin,
    "discussion":MessageSquare,
    "instagram":Instagram
  }[name];
  return React.createElement(icon,{
    "size":20,
    "strokeWidth":1.6,
    "color":"currentColor",
    "aria-hidden":true
  });
}

// statstrade-web.feature.site.information/About [14] 
export function About(){
  return (
    <Frame
      title="About Us"
      path="/site/about-us"
      description="A place to follow the news, examine the evidence and forecast what comes next.">
      <section className="st-site-introduction">
        <h2>Public decisions. A closer look.</h2>
        <p>
          From a council meeting to a national policy decision, the news shapes the places we live and the choices we make. Statstrade connects Australian politics, the economy and business with the evidence behind the headlines.
        </p>
      </section>
      <section
        className="st-site-purpose"
        aria-label="What you will find on Statstrade">
        <article>
          <PageIcon name="news"/>
          <h2>Follow the news</h2>
          <p>
            Reporting and topic briefings bring the decisions, people and context into view.
          </p>
        </article>
        <article>
          <PageIcon name="evidence"/>
          <h2>Check the evidence</h2>
          <p>
            Read the sources, explore different perspectives and see what remains uncertain.
          </p>
        </article>
        <article>
          <PageIcon name="forecast"/>
          <h2>Look ahead</h2>
          <p>
            Make a clear forecast, follow developments and see how the question resolves.
          </p>
        </article>
      </section>
      <section className="st-site-local">
        <div>
          <p className="st-site-eyebrow">National · State · Council</p>
          <h2>The bigger picture. Your local area.</h2>
          <p>
            Public decisions affect different places in different ways. Explore the national picture or get closer to the storylines affecting your state and council.
          </p>
        </div>
        <Link href="/areas">Explore your area →</Link>
      </section>
      <section className="st-site-journey">
        <p className="st-site-eyebrow">How it works</p>
        <h2>From a headline to a better understanding</h2>
        <ol>
          <li>
            <div>
              <h3>Find your topic</h3>
              <p>
                Start with something you care about, wherever it is happening.
              </p>
            </div>
          </li>
          <li>
            <div>
              <h3>Read beyond the headline</h3>
              <p>
                Follow the reporting and check the linked sources. Add useful evidence or reasoning through the storyline discussion.
              </p>
            </div>
          </li>
          <li>
            <div>
              <h3>Follow what happens next</h3>
              <p>
                Explore a forecast, read its rules and return to see how events unfold.
              </p>
            </div>
          </li>
        </ol>
        <Link href="/?view=all">Browse topics →</Link>
      </section>
      <section className="st-site-principles">
        <h2>Evidence comes first</h2>
        <p>
          Reporting, community reasoning and forecasts each have a part to play. A forecast expresses an expectation. Its result follows the question’s published criteria and sources.
        </p>
        <p>
          The Tally shows the points behind a forecast. It does not establish an outcome or its probability. Community reasoning can be reviewed, and published contributions can be flagged for review.
        </p>
        <Link href="/site/faq#evidence">How evidence and results work →</Link>
      </section>
      <section className="st-site-invitation">
        <div>
          <h2>Find your way in</h2>
          <p>
            Follow a topic, bring a useful source or make your first forecast.
          </p>
        </div>
        <Link className="st-primary-button" href="/site/get-involved">Get Involved →</Link>
      </section>
    </Frame>);
}

// statstrade-web.feature.site.information/FAQ [38] 
export function FAQ(){
  return (
    <Frame
      title="FAQ"
      path="/site/faq"
      description="Answers about reading, taking part, early rewards and how questions are resolved.">
      <section id="getting-started">
        <h2>Getting started</h2>
        <details className="st-site-faq">
          <summary>What is Statstrade?</summary>
          <div>
            <p>
              A place to follow Australian political, economic and business news, examine its sources and explore public forecasts about what happens next.
            </p>
            <Link href="/site/about-us">About Us →</Link>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>Can I browse without an account?</summary>
          <div>
            <p>
              Yes. You can read public topics, reporting, sources and forecasts. Sign in when you want to use personal features or take part.
            </p>
            <Link href="/?view=all">Browse topics →</Link>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>How do I find coverage of my state or council?</summary>
          <div>
            <p>
              Use States & councils to explore an area. Account preferences let you choose the places and subjects you want to follow.
            </p>
            <Link href="/areas">Explore your area →</Link>
          </div>
        </details>
      </section>
      <section id="taking-part">
        <h2>Taking part</h2>
        <details className="st-site-faq">
          <summary>How can I contribute evidence or reasoning?</summary>
          <div>
            <p>
              Open a storyline linked to a topic and sign in to contribute. Explain your reasoning and include relevant sources. Contributions may be reviewed before publication.
            </p>
            <Link href="/research">Explore storylines →</Link>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>What do points and units mean?</summary>
          <div>
            <p>
              Points record how much backing you give an outcome in your forecast. Units track your part of an outcome’s rewards. They are different quantities: an early-entry bonus can increase your units without adding points to the tally.
            </p>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>How do early rewards work?</summary>
          <div>
            <p>
              Some questions offer extra units for early forecasts. The reward curve shows how this bonus changes during the entry window. Review the amounts shown before confirming your forecast.
            </p>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>Can I change a forecast after confirming it?</summary>
          <div>
            <p>
              You can adjust a forecast allocation before confirming it. A confirmed entry keeps its original terms. Check the question’s current stage and available actions before taking part.
            </p>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>What happens when a tally becomes fixed?</summary>
          <div>
            <p>
              The tally total is locked and new forecasts stop. Where exchanges are enabled, participants can exchange existing units for points with each other. These exchanges do not increase the tally total.
            </p>
          </div>
        </details>
      </section>
      <section id="evidence">
        <h2>Evidence and results</h2>
        <details className="st-site-faq">
          <summary>How is a question’s result decided?</summary>
          <div>
            <p>
              Each question sets out its outcome criteria, timing and sources. Those criteria determine the result. The distribution of forecast points is not a probability or evidence that an outcome has happened.
            </p>
          </div>
        </details>
        <details className="st-site-faq">
          <summary>How do I flag a forecast or suggest a topic?</summary>
          <div>
            <p>
              Use the report action on published reasoning to flag it for review. For topic suggestions, contact Statstrade through Instagram. Do not post sensitive personal information in public discussions.
            </p>
            <a
              href="https://www.instagram.com/statstrade.com.au/"
              target="_blank"
              rel="noopener noreferrer">Statstrade on Instagram ↗
            </a>
          </div>
        </details>
      </section>
      <Link href="/site/get-involved">Find your next step →</Link>
    </Frame>);
}

// statstrade-web.feature.site.information/InvolvementCard [57] 
export function InvolvementCard({icon,number,title,description,href,label,external}){
  return (
    <section className="st-site-action-card">
      <div className="st-site-action-card__top">
        <span className="st-site-action-icon"><PageIcon name={icon}/></span>
        <span className="st-site-action-number" aria-hidden={true}>{number}</span>
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {label}
          <ArrowUpRight size={15} color="currentColor" aria-hidden={true}/>
        </a>) : (
        <Link href={href}>{label}<span aria-hidden={true}>→</span></Link>)}
    </section>);
}

// statstrade-web.feature.site.information/GetInvolved [63] 
export function GetInvolved(){
  let entry = React.useContext(auth.AuthEntryContext);
  let signedIn = entry && entry.authenticated;
  return (
    <Frame
      title="Get Involved"
      path="/site/get-involved"
      description="Start with a topic you care about. Bring a source, a question or a forecast.">
      <p className="st-site-reading-note">
        <PageIcon name="news"/>
        <span>
          You can read public reporting, topics and forecasts without an account.
        </span>
      </p>
      <div
        className="st-site-action-grid"
        aria-label="Ways to get involved">
        <InvolvementCard
          icon="area"
          number="01"
          title="Follow your area"
          description="Find the decisions affecting your state and council. Follow the places and subjects you want to keep in view."
          href="/areas"
          label="Find your area"/>
        <InvolvementCard
          icon="discussion"
          number="02"
          title="Add to the evidence"
          description="Bring a useful source or explain your reasoning in a storyline discussion. Keep it relevant and respectful; submissions may be reviewed before publication."
          href="/research"
          label="Explore the discussions"/>
        <InvolvementCard
          icon="forecast"
          number="03"
          title="Make a forecast"
          description="Read the question and its rules, then contribute points to the Yes tally or No tally. Review your forecast before confirming it."
          href="/topics"
          label="Find a forecast"/>
        <InvolvementCard
          icon="instagram"
          number="04"
          title="Send us a lead"
          description="Seen a public decision that deserves a closer look? Send a topic suggestion and a useful public source through Instagram."
          href="https://www.instagram.com/statstrade.com.au/"
          external={true}
          label="Statstrade on Instagram"/>
      </div>
      <section className="st-site-invitation">
        <div>
          <h2>{signedIn ? "Make it your own" : "Ready to take part?"}</h2>
          <p>
            Choose your areas and interests, then follow the topics that matter to you.
          </p>
        </div>
        <Link
          className="st-primary-button"
          href={signedIn ? "/account/preferences" : "/account/register?returnTo=%2Fpreferences"}>
          {signedIn ? "Choose your areas and interests" : "Join Statstrade"}
        </Link>
      </section>
      <p className="st-site-help-link">
        A few questions first? 
        <Link href="/site/faq">Read the FAQ →</Link>
      </p>
    </Frame>);
}