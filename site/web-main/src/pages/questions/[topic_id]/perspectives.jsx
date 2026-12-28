import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as perspectives from '@statstrade/feature/reputation/perspectives.jsx'

// statstrade-web.page.questions._topic_id_.perspectives/Page [10] 
export function Page(){
  return (
    <perspectives.PerspectivesPage/>);
}

// statstrade-web.page.questions._topic_id_.perspectives/page-model-key [11] 
Page["pageModelKey"] = "/topics/[topic_id]/perspectives";

// statstrade-web.page.questions._topic_id_.perspectives/getServerSideProps [12] 
export function getServerSideProps(context){
  return loadSharePage("topic",context.params.topic_id);
}

export default Page