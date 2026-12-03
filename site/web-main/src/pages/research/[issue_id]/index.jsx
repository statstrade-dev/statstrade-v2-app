import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.research._issue_id_.index/Page [5] 
export function Page(){
  return (
    <civic.Issue/>);
}

// statstrade-web.page.research._issue_id_.index/page-model-key [6] 
Page["pageModelKey"] = "/research/[issue_id]";

// statstrade-web.page.research._issue_id_.index/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("issue",context.params.issue_id);
}

export default Page