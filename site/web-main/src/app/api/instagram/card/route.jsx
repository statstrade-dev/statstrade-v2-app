import {handleInstagramCard} from '@statstrade/web-main/server/instagram-card.mjs'

export var runtime = "nodejs";

export var dynamic = "force-dynamic";

export function GET(request){
  return handleInstagramCard(request);
}