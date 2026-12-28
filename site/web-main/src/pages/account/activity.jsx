import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.account.activity/Page [5] 
export function Page(){
  return (
    <civic.Activity/>);
}

// statstrade-web.page.account.activity/page-model-key [6] 
Page["pageModelKey"] = "/account/activity";

export default Page