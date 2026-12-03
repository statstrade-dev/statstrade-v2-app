// Server-only Threads transport. Never retry a publishing request automatically.
const numeric = value => { if (!/^\d{1,40}$/.test(value || '')) throw Error('Invalid Threads identifier'); return value; };
export const threadsReadGrant = metadata => metadata.scopes?.includes('threads_read_replies') === true;
export const threadsReplyGrant = metadata => ['threads_read_replies', 'threads_manage_replies'].every(scope => metadata.scopes?.includes(scope));
export function threadsProvider({token,fetcher=fetch,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))}) {
 if(typeof token!=='string'||token.length<20||token.length>4096)throw Error('Threads authorization required');
 async function request(path,body,query={}) {
  const url=new URL('https://graph.threads.com/'+path);
  for(const [key,value]of Object.entries(query))url.searchParams.set(key,value);
  try {
   const response=await fetcher(url,{method:body?'POST':'GET',redirect:'manual',headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/x-www-form-urlencoded'}:{})},...(body?{body:new URLSearchParams(body)}:{}),signal:AbortSignal.timeout(15000)});
   const raw=await response.text();if(raw.length>65536)throw Error();const data=JSON.parse(raw);
   if(!response.ok||data.error)throw Error();return data;
  }catch{throw Error('Threads request was not confirmed');}
 }
 return {
  async verify(){
   const profile=await request('v1.0/me',null,{fields:'id,username'});
   const {data}=await request('v1.0/debug_token',null,{input_token:token,access_token:token});
   if(profile.username!=='statstrade.com.au'||!data?.is_valid||String(data.user_id)!==numeric(profile.id)||data.app_id&&String(data.app_id)!=='1470551395052903'||!['threads_basic','threads_content_publish'].every(s=>data.scopes?.includes(s))||!Number.isFinite(data.expires_at)||data.expires_at*1000<=Date.now())throw Error('Statstrade Threads publishing authorization required');
   return {accountId:profile.id,username:profile.username,scopes:data.scopes,expiresAt:new Date(data.expires_at*1000).toISOString()};
  },
  async refresh(){const value=await request('refresh_access_token',null,{grant_type:'th_refresh_token',access_token:token});if(typeof value.access_token!=='string'||!Number.isFinite(value.expires_in)||value.expires_in<86400)throw Error('Threads refresh was not confirmed');return {token:value.access_token};},
  async createContainer(account,text){if(typeof text!=='string'||!text.trim()||new TextEncoder().encode(text).length>500)throw Error('Threads post exceeds 500 bytes');return numeric((await request('v1.0/'+numeric(account)+'/threads',{media_type:'TEXT',text})).id);},
  async containerStatus(container){return (await request('v1.0/'+numeric(container),null,{fields:'status'})).status;},
  async publishContainer(account,container){return numeric((await request('v1.0/'+numeric(account)+'/threads_publish',{creation_id:numeric(container)})).id);},
  async replies(media,after){
   const page=await request('v1.0/'+numeric(media)+'/replies',null,{
    fields:'id,text,timestamp,is_reply_owned_by_me,root_post,replied_to',reverse:'true',limit:'25',
    ...(after?{after}:{}),
   });
   if(!Array.isArray(page.data))throw Error('Threads reply list unavailable');
   const cursor=page.paging?.cursors?.after;
   return {items:page.data,next:page.paging?.next&&typeof cursor==='string'&&cursor.length<4096?cursor:null};
  },
  async reply(account,target,text){
   const draft=await request('v1.0/'+numeric(account)+'/threads',{media_type:'TEXT',reply_to_id:numeric(target),text});
   const container=numeric(draft.id);
   let ready=false;
   for(let check=0;check<4;check++){
    const {status}=await request('v1.0/'+container,null,{fields:'status'});
    if(status==='FINISHED'){ready=true;break;}
    if(status!=='IN_PROGRESS')throw Error('Threads reply container unavailable');
    if(check<3)await pause(10000);
   }
   if(!ready)throw Error('Threads reply container is still processing');
   const result=await request('v1.0/'+numeric(account)+'/threads_publish',{creation_id:container});
   return {messageId:numeric(result.id)};
  },
  async permalink(media){const value=(await request('v1.0/'+numeric(media),null,{fields:'permalink'})).permalink;const url=new URL(value);if(!['https://www.threads.com','https://www.threads.net','https://threads.com','https://threads.net'].includes(url.origin)||!url.pathname.startsWith('/@statstrade.com.au/post/'))throw Error('Invalid Threads permalink');return url.href;},
 };
}
