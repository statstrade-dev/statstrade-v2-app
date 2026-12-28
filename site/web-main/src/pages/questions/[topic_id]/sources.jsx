import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as sources from '@statstrade/feature/reputation/sources.jsx'

// statstrade-web.page.questions._topic_id_.sources/Page [5] 
export function Page(){
  return (
    <sources.SourcesPage/>);
}

// statstrade-web.page.questions._topic_id_.sources/page-model-key [6] 
Page["pageModelKey"] = "/topics/[topic_id]/sources";

// statstrade-web.page.questions._topic_id_.sources/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("topic",context.params.topic_id);
}

export default Page