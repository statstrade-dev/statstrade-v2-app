import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.research._issue_id_.sources/Page [5] 
export function Page(){
  return (
    <civic.Issue section="sources"/>);
}

// statstrade-web.page.research._issue_id_.sources/page-model-key [6] 
Page["pageModelKey"] = "/research/[issue_id]/sources";

// statstrade-web.page.research._issue_id_.sources/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("issue",context.params.issue_id);
}

export default Page