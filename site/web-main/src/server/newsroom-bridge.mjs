import {handleEditorialMedia} from './editorial-media.mjs';
import {validateTopicBundle} from './topic-v2.mjs';
export function createNewsroomBridge({env=process.env,fetchImpl=fetch}={}){
 const base=env.SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL,key=env.SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_KEY;
 const rpc=async(name,body,token)=>{const r=await fetchImpl(new URL('/rest/v1/rpc/'+name,base),{method:'POST',signal:AbortSignal.timeout(20000),headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json','Content-Profile':'stats_rpc','Accept-Profile':'stats_rpc'},body:JSON.stringify(body)});if(!r.ok){let detail={};try{detail=await r.json()}catch{}const restricted=r.status===401||r.status===403||/permission|reauth|mfa/i.test(detail.message||'');throw Object.assign(Error(restricted?(body.m?.delegated?'Release access and recent authenticator verification are required':'Administrator access and recent authenticator verification are required'):(detail.code==='40001'?'The destination changed. Refresh the review.':'Editorial request rejected; check mapping, readiness and review state')),{status:restricted?403:detail.code==='40001'?409:400});}return r.json()};
 return async(request,operation)=>{try{
  if(!base||!key)return Response.json({error:'Site backend is not configured'},{status:503});
  const token=request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];if(!token)return Response.json({error:'Sign in required'},{status:401});
  const user=await fetchImpl(new URL('/auth/v1/user',base),{headers:{apikey:key,Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)});if(!user.ok)return Response.json({error:'Session expired'},{status:401});const actor=(await user.json()).id;
  if(operation.startsWith('release-')){
   const action=operation.slice('release-'.length);
   if(!['list','inspect','prepare','approve','request_changes','refresh_review','publish','grant_release','revoke_release'].includes(action))
    return Response.json({error:'Unknown release operation'},{status:404});
   const raw=await request.text();
   if(raw.length>12000)return Response.json({error:'Request too large'},{status:413});
   const input=JSON.parse(raw||'{}');
   return Response.json(await rpc('web_newsroom_storylines',{
    org_id:action==='list'?null:input.organization_id,
    operation:action==='list'?'list_assigned':action,
    m:{id:input.id,reason:input.reason,confirmed_revision:input.confirmed_revision,delegated:true}
   },token));
  }
  const state=await rpc('web_newsroom_topics',{actor_id:actor,operation:'list',m:{}},token);
  let connections;try{connections=JSON.parse(env.NEWSROOM_CONNECTIONS||'[]')}catch{throw Object.assign(Error('Newsroom connection configuration is invalid'),{status:503})}
  if(operation.startsWith('media-'))return handleEditorialMedia({request,operation,actor,token,rpc,env,fetchImpl});
  if(operation==='connections')return Response.json({connections:connections.map(c=>({id:c.id,label:c.label,configured:Boolean(env[c.keyEnv])})),...state});
  if(operation.startsWith('storylines-')){
   const action=operation.slice('storylines-'.length),raw=await request.text();
   if(raw.length>20000)return Response.json({error:'Request too large'},{status:413});
   const input=JSON.parse(raw||'{}');
   const command=(op,m={})=>rpc('web_newsroom_storylines',{org_id:input.organization_id,operation:op,m},token);
   if(['list','inspect','prepare','approve','request_changes','refresh_review','publish','grant_release','revoke_release'].includes(action))
    return Response.json(await command(action,{id:input.id,reason:input.reason,topics:input.topics,confirmed_revision:input.confirmed_revision,user_id:input.user_id}));
   if(!['ready','preview','import'].includes(action))return Response.json({error:'Unknown operation'},{status:404});
   const c=connections.find(connection=>connection.id===input.connection);
   if(!c||!env[c.keyEnv])return Response.json({error:'Choose a configured desk export connection'},{status:503});
   const url=new URL(c.url);
   if(url.protocol!=='https:'&&!(env.NODE_ENV!=='production'&&['localhost','127.0.0.1'].includes(url.hostname)))
    return Response.json({error:'Invalid desk endpoint'},{status:503});
   if(action!=='ready'&&!/^[a-f0-9-]{36}$/i.test(input.revision_id||''))
    return Response.json({error:'Choose a ready revision'},{status:400});
   const response=await fetchImpl(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{Authorization:'Bearer '+env[c.keyEnv],'Content-Type':'application/json'},
    body:JSON.stringify({action:'statstrade.storylines.'+(action==='ready'?'list':'export'),input:{revision_id:input.revision_id}})});
   if(!response.ok)return Response.json({error:'The Newsroom desk or ready revision is unavailable'},{status:502});
   const text=await response.text();
   if(new TextEncoder().encode(text).length>1500000)return Response.json({error:'Storyline exceeds the import limit'},{status:413});
   const {result}=JSON.parse(text);
   if(action==='ready'){
    if(!Array.isArray(result))return Response.json({error:'Invalid ready Storyline list'},{status:502});
    return Response.json({items:result});
   }
   if(result?.revision_id!==input.revision_id||result.format!=='statstrade.newsroom-storyline'||result.version!==1)
    return Response.json({error:'Invalid Storyline snapshot'},{status:400});
   const bundle={...result,source_instance:c.id};
   if(action==='preview')return Response.json(bundle);
   return Response.json(await command('import',{bundle,desk_id:input.desk_id,edition_id:input.edition_id}));
  }
  if(!['topics','preview','preview-file','draft','import','import-file','approve','publish','withdraw'].includes(operation))return Response.json({error:'Unknown operation'},{status:404});
  const fileOperation=['preview-file','import-file'].includes(operation);
  const raw=await request.text();if(new TextEncoder().encode(raw).length>(fileOperation?5010000:20000))return Response.json({error:'Request too large'},{status:413});const input=JSON.parse(raw||'{}');
  if(fileOperation){
   const bundle=validateTopicBundle(input.bundle);
   if(operation==='preview-file')return Response.json(bundle);
   return Response.json(await rpc('web_newsroom_topics',{actor_id:actor,operation:'import',m:{bundle,organization_id:input.organization_id,desk_id:input.desk_id,edition_id:input.edition_id}},token));
  }
  if(['draft','approve','publish','withdraw'].includes(operation))return Response.json(await rpc('web_newsroom_topics',{actor_id:actor,operation:operation==='draft'?'preview':operation,m:{id:input.id,reason:input.reason}},token));
  const c=connections.find(c=>c.id===input.connection);if(!c||!env[c.keyEnv])return Response.json({error:'A desk export connection must be configured by an administrator'},{status:503});
  const url=new URL(c.url);if(url.protocol!=='https:'&&!(env.NODE_ENV!=='production'&&['localhost','127.0.0.1'].includes(url.hostname)))throw Object.assign(Error('Unsafe Newsroom endpoint'),{status:503});
  const source=await fetchImpl(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+env[c.keyEnv],'Content-Type':'application/json'},body:JSON.stringify({action:operation==='topics'?'statstrade.list':'statstrade.export',input:operation==='topics'?{q:input.q||'',limit:50,...(input.after?{after:input.after}:{})}:{story_id:input.topic_id}})});
  if(!source.ok)return Response.json({error:source.status===401||source.status===403?'Newsroom key is missing export permission or has been revoked':'Newsroom is unavailable; no topic was imported'},{status:502});
  const text=await source.text();if(new TextEncoder().encode(text).length>5000000)return Response.json({error:'Topic snapshot exceeds the import limit'},{status:413});const result=JSON.parse(text).result;
  if(operation==='topics')return Response.json(result);
  const bundle=validateTopicBundle(result);
  if(operation==='preview')return Response.json(bundle);
  return Response.json(await rpc('web_newsroom_topics',{actor_id:actor,operation:'import',m:{bundle,organization_id:input.organization_id,desk_id:input.desk_id,edition_id:input.edition_id}},token));
 }catch(error){return Response.json({error:error.status?error.message:'Invalid import request'},{status:error.status||400})}};
}
const bridge=createNewsroomBridge();
export const handleNewsroomBridge=async(...args)=>{const response=await bridge(...args);response.headers.set('Cache-Control','private, no-store');return response};
