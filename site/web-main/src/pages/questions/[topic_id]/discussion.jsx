import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as discussion from '@statstrade/feature/civic/discussion.jsx'

// statstrade-web.page.questions._topic_id_.discussion/Page [5] 
export function Page(){
  return (
    <discussion.DiscussionPage/>);
}

// statstrade-web.page.questions._topic_id_.discussion/page-model-key [6] 
Page["pageModelKey"] = "/topics/[topic_id]/discussion";

// statstrade-web.page.questions._topic_id_.discussion/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("topic",context.params.topic_id);
}

export default Page