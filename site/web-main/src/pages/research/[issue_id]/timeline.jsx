import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.research._issue_id_.timeline/Page [5] 
export function Page(){
  return (
    <civic.Issue section="timeline"/>);
}

// statstrade-web.page.research._issue_id_.timeline/page-model-key [6] 
Page["pageModelKey"] = "/research/[issue_id]/timeline";

// statstrade-web.page.research._issue_id_.timeline/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("issue",context.params.issue_id);
}

export default Page