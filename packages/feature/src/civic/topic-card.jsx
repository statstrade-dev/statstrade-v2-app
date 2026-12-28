import React from 'react'

import Link from 'next/link'

import * as router from 'next/router'

import * as tools from '@statstrade/feature/civic/card-tools.jsx'

import * as coverage from '@statstrade/feature/civic/coverage-filters.jsx'

import * as artwork from '@statstrade/feature/newsroom/cards.jsx'

// statstrade-web.feature.civic.topic-card/numberLabel [3] 
export function numberLabel(value){
  return Number(value || 0).toLocaleString("en-AU",{"maximumFractionDigits":1});
}

// statstrade-web.feature.civic.topic-card/dateLabel [5] 
export function dateLabel(value){
  if((null == value) || (value == "")){
    return "Not yet set";
  }
  let date = new Date(value);
  if(Number.isNaN(date.getTime())){
    return value;
  }
  return date.toLocaleDateString("en-AU",{
    "day":"numeric",
    "month":"short",
    "year":"numeric",
    "timeZone":"Australia/Melbourne"
  });
}

// statstrade-web.feature.civic.topic-card/resolutionLabel [10] 
export function resolutionLabel(value){
  if(((typeof value) == "string") && value.trim() && !new RegExp("^[0-9]{4}-[0-9]{2}-[0-9]{2}($|T)").test(value)){
    return value;
  }
  return dateLabel(value);
}

// statstrade-web.feature.civic.topic-card/PoolComparison [14] 
export function PoolComparison({pool}){
  let rows = (pool && pool.totals) || [];
  let total = rows.reduce(function (sum,row){
    return sum + Number(row.points || 0);
  },0);
  return (
    <section className="st-topic-card__pools" aria-label="Tally">
      <p className="st-topic-card__pool-label">Tally</p>
      {pool ? (
        <React.Fragment>
          <dl>
            {rows.map(function (row){
              let percent = (total > 0) ? (100 * (Number(row.points) / total)) : null;
              return (
                <div key={row.id}>
                  <dt>{row.title + " tally"}</dt>
                  <dd>
                    <strong>{numberLabel(row.points) + " points"}</strong>
                    <span>{(null == percent) ? "—" : (numberLabel(percent) + "%")}</span>
                  </dd>
                  <div className="st-topic-card__pool-rail" aria-hidden={true}><span style={{"width":(percent || 0) + "%"}}/></div>
                </div>);
            })}
          </dl>
          <p className="st-topic-card__pool-total">
            {numberLabel(total) + " points · " + numberLabel(pool.entries_count) + ((Number(pool.entries_count) == 1) ? " entry" : " entries")}
          </p>
          {(total == 0) ? (
            <p className="st-topic-card__note">No points committed yet.</p>) : null}
          <p className="st-topic-card__note">Share of committed points, not win probabilities.</p>
          {(Number(pool.platform_points) > 0) ? (
            <p className="st-topic-card__note">
              {"Includes " + numberLabel(pool.platform_points) + " platform-funded points."}
            </p>) : null}
        </React.Fragment>) : (
        <p className="st-topic-card__note">Tally totals are unavailable.</p>)}
    </section>);
}

// statstrade-web.feature.civic.topic-card/PoolIndicator [30] 
export function PoolIndicator({forecasts}){
  let pool = forecasts[0] && forecasts[0].pool;
  let rows = (pool && pool.totals) || [];
  let total = rows.reduce(function (sum,row){
    return sum + Number(row.points || 0);
  },0);
  let leader = rows.slice().sort(function (a,b){
    return Number(b.points) - Number(a.points);
  })[0];
  let label = (forecasts.length > 1) ? (forecasts.length + " tallies") : (((rows.length == 2) && (total > 0) && (rows[0].points == rows[1].points)) ? "50 / 50" : ((total > 0) ? (leader.title + " " + numberLabel(100 * (Number(leader.points) / total)) + "%") : (pool ? "Empty tally" : "—")));
  return (
    <tools.Popover
      label="Tally"
      trigger={(
          <span className="st-card-indicator">
            <span>{label}</span>
            <span className="st-card-indicator__bar">
              {((forecasts.length > 1) ? [] : rows).map(function (row,index){
                return (
                  <i
                    key={row.id}
                    style={{
                        "width":((total > 0) ? (100 * (Number(row.points) / total)) : 0) + "%",
                        "opacity":(index == 0) ? 0.5 : 1
                      }}/>);
              })}
            </span>
          </span>)}>
      {(forecasts.length == 0) ? (
        <p>No public forecast is linked yet.</p>) : null}
      {forecasts.map(function (forecast){
        return (
          <div key={forecast.id}>
            <a href={"/topics/" + forecast.id}>{forecast.title}</a>
            <PoolComparison pool={forecast.pool}/>
          </div>);
      })}
    </tools.Popover>);
}

// statstrade-web.feature.civic.topic-card/scheduleLabel [39] 
export function scheduleLabel(value){
  if((null == value) || (value == "")){
    return "Not yet set";
  }
  let date = new Date(value);
  if(Number.isNaN(date.getTime())){
    return "Not yet set";
  }
  return date.toLocaleString("en-AU",{
    "day":"numeric",
    "month":"short",
    "year":"numeric",
    "hour":"numeric",
    "minute":"2-digit",
    "timeZone":"Australia/Sydney",
    "timeZoneName":"short"
  });
}

// statstrade-web.feature.civic.topic-card/bonusLabel [44] 
export function bonusLabel(rate){
  if((null == rate) || !Number.isFinite(Number(rate))){
    return "Not available";
  }
  return (100 * Number(rate)).toLocaleString("en-AU",{"maximumFractionDigits":2}) + "%";
}

// statstrade-web.feature.civic.topic-card/closingDate [47] 
export function closingDate(forecasts){
  let dates = forecasts.map(function (forecast){
    return forecast.closes_at;
  }).filter(function (value){
    return !(null == value) && !(value == "") && !Number.isNaN(new Date(value).getTime());
  });
  return (dates.length > 0) ? dates.sort(function (a,b){
    return new Date(a).getTime() - new Date(b).getTime();
  })[0] : null;
}

// statstrade-web.feature.civic.topic-card/MarketGuidelines [50] 
export function MarketGuidelines({forecast}){
  let source = {
    "href":forecast.resolution_url,
    "title":forecast.resolution_source || "Official source"
  };
  let hasSource = ((typeof source.href) == "string") && source.href.trim() && tools.safeLink(source);
  return (
    <section className="st-market-guidelines">
      <Link
        href={"/topics/" + forecast.id + "#resolution-rules"}
        prefetch={false}>Market rules →
      </Link>
      <dl>
        <div>
          <dt>Source</dt>
          <dd>
            {hasSource ? (
              <tools.ReadingLink link={source}/>) : (
              <span>{forecast.resolution_source || "Not supplied"}</span>)}
          </dd>
        </div>
      </dl>
    </section>);
}

// statstrade-web.feature.civic.topic-card/MarketDates [56] 
export function MarketDates({forecasts}){
  return (
    <tools.Popover
      label="Market details"
      trigger={(
          <tools.ActionIcon name="calendar"/>)}>
      {forecasts.map(function (forecast){
        return (
          <div
            key={forecast.id}
            className="st-market-dates st-market-dates--compact">
            {(forecasts.length > 1) ? (
              <p className="st-market-dates__title">{forecast.title}</p>) : null}
            <dl>
              <div><dt>Starts</dt><dd>{dateLabel(forecast.opens_at)}</dd></div>
              <div>
                <dt>Reward window starts</dt>
                <dd>{dateLabel(forecast.vesting_start)}</dd>
              </div>
              <div>
                <dt>Reward window ends</dt>
                <dd>{dateLabel(forecast.vesting_end)}</dd>
              </div>
              <div><dt>Closes</dt><dd>{dateLabel(forecast.closes_at)}</dd></div>
              <div>
                <dt>Resolves</dt>
                <dd>{resolutionLabel(forecast.resolution_estimate)}</dd>
              </div>
            </dl>
            <dl>
              <div>
                <dt>Bonus units</dt>
                <dd>
                  <span>{bonusLabel(forecast.vesting_bonus_rate)}</span>
                  {(!(null == forecast.vesting_initial_bonus) && !(null == forecast.vesting_bonus_rate) && !(Number(forecast.vesting_initial_bonus) == Number(forecast.vesting_bonus_rate))) ? (
                    <small>{"Starts at " + bonusLabel(forecast.vesting_initial_bonus)}</small>) : null}
                </dd>
              </div>
            </dl>
            <MarketGuidelines forecast={forecast}/>
          </div>);
      })}
    </tools.Popover>);
}

// statstrade-web.feature.civic.topic-card/TopicCard [69] 
export function TopicCard({row,issue,featured}){
  let route = router.useRouter();
  let forecasts = issue ? (row.forecasts || []) : [row];
  let first = forecasts[0];
  let closeAt = closingDate(forecasts);
  let issueHref = "/research/" + (row.issue_shortcode || row.shortcode || row.issue_id || row.id);
  let titleHref = issue ? issueHref : ("/topics/" + row.id);
  return (
    <article className="st-topic-card st-public-card">
      <div className="st-card-media"><artwork.EditorialImage image={row.image}/></div>
      <div className="st-topic-card__heading">
        <div className="st-card-classification">
          <p className="st-kicker">{(row.subjects || []).join(" / ")}</p>
          <tools.ScopeIndicator geography={row.geography}/>
        </div>
        {!(null == closeAt) ? (
          <time
            className="st-card-close-date"
            dateTime={new Date(closeAt).toISOString()}
            title={"Market closes " + dateLabel(closeAt)}
            aria-label={"Market closes " + dateLabel(closeAt)}>{dateLabel(closeAt)}
          </time>) : null}
      </div>
      <h2 title={row.title}>
        <Link
          href={coverage.browseLink(titleHref,route.asPath)}
          prefetch={false}>{row.title}
        </Link>
      </h2>
      <p className="st-topic-card__summary">{row.summary || row.description}</p>
      <nav className="st-card-toolbar" aria-label="Topic actions">
        <PoolIndicator forecasts={forecasts}/>
        {(forecasts.length > 0) ? (
          <MarketDates forecasts={forecasts}/>) : null}
        <tools.Reading
          reading={row.reading}
          moreHref={issueHref}
          geography={row.geography}/>
        <tools.Share href={titleHref} title={row.title}/>
      </nav>
    </article>);
}