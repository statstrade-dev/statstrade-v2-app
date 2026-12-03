import React from 'react'

import * as cards from '@statstrade/feature/newsroom/cards.jsx'

// statstrade-web.feature.home.headlines/Headlines [3] 
export function Headlines({items}){
  let [index,setIndex] = React.useState(0);
  let [paused,setPaused] = React.useState(false);
  let [hover,setHover] = React.useState(false);
  let [focus,setFocus] = React.useState(false);
  let [reduced,setReduced] = React.useState(true);
  let [hidden,setHidden] = React.useState(false);
  let start = React.useRef(null);
  React.useEffect(function (){
    let media = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update(){
      setReduced(media.matches);
    }
    function visibility(){
      setHidden(document.hidden);
    }
    update();
    visibility();
    media.addEventListener("change",update);
    document.addEventListener("visibilitychange",visibility);
    return function (){
      media.removeEventListener("change",update);
      document.removeEventListener("visibilitychange",visibility);
    };
  },[]);
  function move(delta){
    setIndex(function (value){
      return (value + delta + items.length) % items.length;
    });
  }
  React.useEffect(function (){
    if((items.length > 1) && !paused && !hover && !focus && !reduced && !hidden){
      let timer = setInterval(function (){
        move(1);
      },8000);
      return function (){
        clearInterval(timer);
      };
    }
  },[items.length,paused,hover,focus,reduced,hidden]);
  if(items.length == 0){
    return null;
  }
  let slide = items[index % items.length];
  return (
    <section
      onTouchEnd={function (e){
          if(!(start.current == null) && (Math.abs(e.changedTouches[0].clientX - start.current) > 50)){
            move((e.changedTouches[0].clientX < start.current) ? 1 : -1);
          }
          start.current = null;
        }}
      aria-label="Top headlines"
      onFocusCapture={function (){
          setFocus(true);
        }}
      onMouseEnter={function (){
          setHover(true);
        }}
      onTouchStart={function (e){
          start.current = e.touches[0].clientX;
        }}
      className="st-headlines"
      aria-roledescription="carousel"
      onMouseLeave={function (){
          setHover(false);
        }}
      onKeyDown={function (e){
          if(e.key == "ArrowLeft"){
            move(-1);
          }
          if(e.key == "ArrowRight"){
            move(1);
          }
        }}
      onBlurCapture={function (e){
          if(!e.currentTarget.contains(e.relatedTarget)){
            setFocus(false);
          }
        }}>
      {slide.image ? (
        <cards.EditorialImage image={slide.image}/>) : null}
      <p className="st-kicker">
        {"Top stories · " + ((slide.label == "Issue briefing") ? "Storyline briefing" : slide.label)}
      </p>
      <h2><a href={slide.href}>{slide.title}</a></h2>
      <p>{slide.summary}</p>
      <time>
        {slide.date ? new Date(slide.date).toLocaleDateString("en-AU",{"day":"numeric","month":"short","year":"numeric"}) : ""}
      </time>
      <p className="st-headline-publisher">{slide.publisher}</p>
      {(items.length > 1) ? (
        <nav className="st-cluster" aria-label="Headline controls">
          <button
            type="button"
            onClick={function (){
                move(-1);
              }}
            aria-label="Previous headline">←
          </button>
          {items.map(function (row,i){
            return (
              <button
                type="button"
                key={row.id}
                aria-label={"Headline " + (i + 1)}
                aria-pressed={(index % items.length) == i}
                onClick={function (){
                    setIndex(i);
                  }}>{i + 1}
              </button>);
          })}
          <button
            type="button"
            onClick={function (){
                move(1);
              }}
            aria-label="Next headline">→
          </button>
          <button
            type="button"
            aria-pressed={paused}
            onClick={function (){
                setPaused(!paused);
              }}>{paused ? "Resume" : "Pause"}
          </button>
        </nav>) : null}
    </section>);
}