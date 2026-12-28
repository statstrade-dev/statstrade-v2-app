import React from 'react'

// statstrade-web.feature.profile.place-picker/PlacePicker [3] 
export function PlacePicker({areas,values,onLocation}){
  let [pin,setPin] = React.useState(null);
  let [focusId,setFocusId] = React.useState(null);
  let [ready,setReady] = React.useState(false);
  let [failed,setFailed] = React.useState(false);
  let interacted = React.useRef(false);
  let host = React.useRef(null);
  let controller = React.useRef(null);
  let callbacks = React.useRef(null);
  let current = React.useRef(null);
  React.useEffect(function (){
    if(values.home && !pin && !interacted.current){
      let area = areas.find(function (row){
        return row.id == values.home;
      });
      if(area){
        setFocusId(area.id);
        setPin({
          "state":(area.kind == "council") ? area.parent_id : area.id,
          "region":(area.kind == "council") ? area.id : null
        });
      }
    }
  },[values.home,areas]);
  function clear(){
    interacted.current = true;
    setPin(null);
    setFocusId(null);
    onLocation(null);
  }
  callbacks.current = {
    "onPin":function (next){
        interacted.current = true;
        setPin(next);
        onLocation(next);
        if(!focusId && next.state){
          setFocusId(next.state);
        }
      },
    "onReady":function (){
        setReady(true);
      },
    "onError":function (){
        setFailed(true);
      }
  };
  current.current = {
    "stateId":pin && pin.state,
    "focusId":focusId,
    "pin":pin,
    "chosen":values.areas
  };
  React.useEffect(function (){
    let cancelled = false;
    function start(){
      if(cancelled || !host.current){
        return;
      }
      controller.current = window.StatstradePlaceMap.mount(host.current,{
        "onPin":function (value){
                callbacks.current.onPin(value);
              },
        "onReady":function (){
                callbacks.current.onReady();
              },
        "onError":function (){
                callbacks.current.onError();
              }
      });
      controller.current.update(current.current);
    }
    let script = null;
    function fail(){
      if(!cancelled){
        setFailed(true);
      }
    }
    let existing = window.StatstradePlaceMap && (window.StatstradePlaceMap.version == "location-v2");
    if(existing){
      start();
    }
    if(!existing){
      script = document.createElement("script");
      script.type = "module";
      script.src = "/onboarding-maplibre.mjs?v=location-v2";
      script.addEventListener("load",start);
      script.addEventListener("error",fail);
      document.head.appendChild(script);
    }
    return function (){
      cancelled = true;
      if(script){
        script.removeEventListener("load",start);
        script.removeEventListener("error",fail);
      }
      if(controller.current){
        controller.current.destroy();
        controller.current = null;
      }
    };
  },[]);
  React.useEffect(function (){
    if(controller.current){
      controller.current.update(current.current);
    }
  },[focusId,pin,values.areas]);
  let labels = values.areas.map(function (id){
    let area = areas.find(function (row){
      return row.id == id;
    });
    return (area && area.title) || id;
  });
  return (
    <div className="st-compact-picker">
      <div className="st-place-map-wrap">
        <div
          ref={host}
          className="st-place-map"
          role="region"
          aria-label="Select location"
          data-place-map={true}
          aria-busy={!ready}
          hidden={failed}/>
        {(ready || failed) ? null : (
          <span
            className="st-map-loading"
            role="progressbar"
            aria-label="Loading map"/>)}
        {failed ? (
          <span className="st-map-error" role="status">Map unavailable</span>) : null}
      </div>
      {pin ? (
        <div className="st-location-result">
          <output aria-label="Districts">
            {(values.areas.length > 0) ? labels.join(" · ") : "Outside coverage"}
          </output>
          <button
            type="button"
            className="st-place-chip"
            aria-label="Clear location"
            onClick={clear}>×
          </button>
        </div>) : null}
    </div>);
}