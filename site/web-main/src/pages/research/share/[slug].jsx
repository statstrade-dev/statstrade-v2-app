import {loadResearchSharePage} from '@statstrade/web-main/server/social-cards.mjs'

// statstrade-web.page.research.share._slug_/Page [7] 
export function Page(){
  return null;
}

// statstrade-web.page.research.share._slug_/getServerSideProps [8] 
export function getServerSideProps(context){
  return loadResearchSharePage(context);
}

export default Page