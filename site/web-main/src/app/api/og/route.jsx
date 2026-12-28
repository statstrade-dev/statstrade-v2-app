import {handleShareImage} from '@statstrade/web-main/server/social-cards.mjs'

export function GET(request){
  return handleShareImage(request);
}