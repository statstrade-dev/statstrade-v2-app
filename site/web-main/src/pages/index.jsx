import * as civic from '@statstrade/feature/civic/today.jsx'

// statstrade-web.page.index/Page [5] 
export function Page(){
  return (
    <civic.Today/>);
}

// statstrade-web.page.index/page-model-key [6] 
Page["pageModelKey"] = "/";

export default Page