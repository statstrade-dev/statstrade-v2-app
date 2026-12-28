import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as civic from '@statstrade/feature/civic/pages.jsx'

// statstrade-web.page.issues._issue_id_/Page [5] 
export function Page(){
  return (
    <civic.Issue/>);
}

// statstrade-web.page.issues._issue_id_/page-model-key [6] 
Page["pageModelKey"] = "/research/[issue_id]";

// statstrade-web.page.issues._issue_id_/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("issue",context.params.issue_id);
}

export default Page