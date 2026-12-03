import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.research.index/Page [5] 
export function Page(){
  return (
    <civic.Browse mode="issues"/>);
}

// statstrade-web.page.research.index/page-model-key [6] 
Page["pageModelKey"] = "/research";

export default Page