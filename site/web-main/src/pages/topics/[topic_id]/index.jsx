import dynamic from 'next/dynamic'

import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

// statstrade-web.page.topics._topic_id_.index/Workspace [5] 
export var Workspace = dynamic(function (){
  return import("@statstrade/feature/reputation/question.jsx").then(function (module){
    return module.QuestionPage;
  });
},{"ssr":false});

// statstrade-web.page.topics._topic_id_.index/Page [7] 
export function Page(){
  return (
    <Workspace/>);
}

// statstrade-web.page.topics._topic_id_.index/page-model-key [8] 
Page["pageModelKey"] = "/topics/[topic_id]";

// statstrade-web.page.topics._topic_id_.index/getServerSideProps [10] 
export function getServerSideProps(context){
  return loadSharePage("topic",context.params.topic_id);
}

export default Page