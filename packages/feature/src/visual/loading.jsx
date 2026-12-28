import * as router from 'next/router'

import React from 'react'

// statstrade-web.feature.visual.loading/LoadingBar [4] 
export function LoadingBar(){
  return (
    <div
      className="st-page-loading"
      role="progressbar"
      aria-label="Loading page"><span/>
    </div>);
}

// statstrade-web.feature.visual.loading/RouteLoading [7] 
export function RouteLoading(){
  let route = router.useRouter();
  let [pending,setPending] = React.useState(true);
  React.useEffect(function (){
    setPending(false);
    let start = function (){
      setPending(true);
    };
    let finish = function (){
      setPending(false);
    };
    route.events.on("routeChangeStart",start);
    route.events.on("routeChangeComplete",finish);
    route.events.on("routeChangeError",finish);
    return function (){
      route.events.off("routeChangeStart",start);
      route.events.off("routeChangeComplete",finish);
      route.events.off("routeChangeError",finish);
    };
  },[route.events]);
  return pending ? (
    <LoadingBar/>) : null;
}