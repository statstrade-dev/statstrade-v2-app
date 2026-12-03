import Link from 'next/link'

import * as tools from '@statstrade/feature/civic/card-tools.jsx'

// statstrade-web.feature.newsroom.cards/EditorialImage [3] 
export function EditorialImage({image}){
  let src = (image && image.path) ? (process.env.NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/statstrade-reader-published/" + image.path) : (((process.env.NODE_ENV == "development") && image && image.preview_src) ? image.preview_src : null);
  return src ? (
    <figure className="st-editorial-image">
      <img
        src={src}
        alt={image.alt || ""}
        width={768}
        height={512}
        loading="lazy"/>
      {(image.credit && !(image.show_credit == false)) ? (
        <figcaption>{image.credit}</figcaption>) : null}
    </figure>) : null;
}

// statstrade-web.feature.newsroom.cards/StoryCard [6] 
export function StoryCard({row}){
  return (
    <article className="st-panel st-story-card st-public-card">
      <div className="st-card-media"><EditorialImage image={row.image}/></div>
      <p className="st-kicker">{row.organization || "Published reporting"}</p>
      <h2>
        <Link href={"/newsroom/" + row.id} prefetch={false}>{row.headline}</Link>
      </h2>
      <p className="st-topic-card__summary">{row.standfirst}</p>
      <div className="st-card-dates">{row.published_at}</div>
      <nav className="st-card-toolbar" aria-label="Article actions">
        <Link href={"/newsroom/" + row.id} prefetch={false}>Read article</Link>
        <tools.Reading
          reading={row.reading}
          label="Sources"
          geography={row.geography}/>
        <tools.Share href={"/newsroom/" + row.id} title={row.headline}/>
      </nav>
    </article>);
}