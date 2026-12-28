import {handleNewsroomBridge} from '@statstrade/web-main/server/newsroom-bridge.mjs'

export var runtime = "nodejs";

export async function POST(request,context){
  let params = await context.params;
  return handleNewsroomBridge(request,params.operation);
}