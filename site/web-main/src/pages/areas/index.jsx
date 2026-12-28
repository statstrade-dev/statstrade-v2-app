import * as areas from '@statstrade/feature/civic/areas.jsx'

// statstrade-web.page.areas.index/Page [4] 
export function Page(){
  return (
    <areas.AreasPage detail={false}/>);
}

// statstrade-web.page.areas.index/page-model-key [5] 
Page["pageModelKey"] = "/areas";

export default Page