import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.topics.index/Page [5] 
export function Page(){
  return (
    <civic.Browse mode="forecasts"/>);
}

// statstrade-web.page.topics.index/page-model-key [6] 
Page["pageModelKey"] = "/topics";

export default Page