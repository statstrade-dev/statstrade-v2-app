import {loadSharePage} from '@statstrade/web-main/server/social-cards.mjs'

import * as market_data from '@statstrade/feature/reputation/market-data.jsx'

// statstrade-web.page.questions._topic_id_.market/Page [5] 
export function Page(){
  return (
    <market_data.MarketDataPage/>);
}

// statstrade-web.page.questions._topic_id_.market/page-model-key [6] 
Page["pageModelKey"] = "/topics/[topic_id]/market";

// statstrade-web.page.questions._topic_id_.market/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadSharePage("topic",context.params.topic_id);
}

export default Page