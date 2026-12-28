import {test} from 'node:test';import assert from 'node:assert/strict';
import {instagramPublishingProvider} from '../instagram-publishing-provider.mjs';
import {instagramQuestionCard,handleInstagramCard} from '../instagram-card.mjs';
import {instagramPublishingHTTP} from '../../messaging/instagram-publishing-http.mjs';
const actor={id:'10000000-0000-4000-8000-000000000001',verified:true},topic='20000000-0000-4000-8000-000000000001',requestId='30000000-0000-4000-8000-000000000001';
test('publishing transport requires permission and canonical public image URLs',async()=>{
 assert.throws(()=>instagramPublishingProvider({accountId:'123',graphVersion:'v27.0',token:'fixture',scopes:[]}));
 let calls=0;const p=instagramPublishingProvider({accountId:'123',graphVersion:'v27.0',token:'fixture',scopes:['instagram_content_publish'],fetcher:async(url,init)=>{calls++;assert.equal(init.headers.Authorization,'Bearer fixture');assert.equal(new URL(url).host,'graph.facebook.com');return Response.json({id:'456'})}});
 await assert.rejects(p.createContainer({imageURL:'http://localhost/image.jpg'}));assert.equal(calls,0);
 assert.equal(await p.createContainer({imageURL:'https://statstrade.com.au/api/instagram/card?publication='+topic,caption:'Question',altText:'Question'}),'456');assert.equal(calls,1);
});
test('question card escapes text and preserves long titles in bounded typography',()=>{
 const svg=instagramQuestionCard({title:'<script>'+('A'.repeat(300)),closes_at:Date.now()+86400000});assert.ok(!svg.includes('<script>'));assert.ok(svg.includes('&lt;script&gt;'));assert.match(svg,/width="1080" height="1350"/);
});
test('card handler loads public question and emits JPEG without server keys',async()=>{
 const r=await handleInstagramCard(new Request('https://statstrade.com.au/api/instagram/card?topic='+topic),{env:{SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture'},fetcher:async(url,init)=>{assert.equal(init.headers.apikey,'sb_publishable_fixture');return Response.json({question:{title:'A public question',locks_at:Date.now()+100000}})},render:async svg=>Buffer.from([255,216,255,217])});
 assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/jpeg');
});
test('HTTP actor verification rejects before touching storage or Meta',async()=>{
 const h=instagramPublishingHTTP({actor:null,config:{administrators:[]},db:{query(){throw Error('must not run')}}});assert.equal((await h(new Request('https://api.statstrade.com.au/v1/instagram/questions/'+topic+'/publication'),topic)).status,403);
});
test('authorized HTTP publish persists container then media linkage',async()=>{
 const operations=[],graph=[];const publication={id:topic,status:'draft',card:{title:'Fixture'},caption:'Fixture'};
 const db={query:async(sql,args)=>{if(sql.includes('prepare'))return [{value:publication}];const action=args[2];operations.push(action);return [{value:action==='claim'?{...publication,status:'publishing',lease:requestId}:action==='published'?{...publication,status:'published',media_id:'789',permalink:'https://www.instagram.com/p/fixture/'}:publication}]}};
 const h=instagramPublishingHTTP({db,config:{administrators:[actor.id],accountId:'123',graphVersion:'v27.0'},actor,loadProvider:async()=>({config:{token:'fixture'},validatePageToken:async()=>({scopes:['instagram_content_publish']})}),fetcher:async(url,init)=>{graph.push(new URL(url).pathname);if(new URL(url).pathname.endsWith('/media'))assert.equal(JSON.parse(init.body).image_url,'https://statstrade.com.au/api/instagram/card?publication='+topic);if(new URL(url).searchParams.has('fields'))return Response.json(new URL(url).searchParams.get('fields')==='status_code'?{status_code:'FINISHED'}:{permalink:'https://www.instagram.com/p/fixture/'});return Response.json({id:new URL(url).pathname.endsWith('/media')?'456':'789'})}});
 const r=await h(new Request('https://api.statstrade.com.au/v1/instagram/questions/'+topic+'/publication',{method:'POST',body:JSON.stringify({requestId,caption:'Fixture'})}),topic);
 assert.equal(r.status,200);assert.equal((await r.json()).publication.media_id,'789');assert.deepEqual(operations,['claim','container','published']);assert.equal(graph.length,4);
});
test('missing publishing permission requests reconnection before claiming the draft',async()=>{
 const queries=[];
 const h=instagramPublishingHTTP({actor,config:{administrators:[actor.id],accountId:'123',graphVersion:'v27.0'},
  db:{query:async sql=>{queries.push(sql);return [{value:{id:topic,status:'draft'}}]}},
  loadProvider:async()=>({validatePageToken:async()=>({scopes:[]})}),
  fetcher:async()=>assert.fail('Must not call Meta without publishing permission')});
 const r=await h(new Request('https://api.statstrade.com.au/v1/instagram/questions/'+topic+'/publication',{method:'POST',body:JSON.stringify({requestId,caption:'Fixture'})}),topic);
 assert.equal(r.status,409);
 assert.deepEqual(await r.json(),{error:'Reconnect Instagram with publishing permission before publishing.'});
 assert.equal(queries.length,1);
 assert.match(queries[0],/instagram_publication_prepare/);
});
test('reconciliation rejects missing timestamps, wrong media and future posts',async()=>{
 for(const actual of [{id:'789',timestamp:'invalid'},{id:'999',timestamp:new Date().toISOString()},{id:'789',timestamp:new Date(Date.now()+3600000).toISOString()}]){
  let reconciled=false;const saved={caption:'Saved caption',created_at:new Date(Date.now()-10000).toISOString()};
  const h=instagramPublishingHTTP({actor,config:{administrators:[actor.id],accountId:'123'},db:{query:async sql=>{if(sql.includes('reconcile'))reconciled=true;return [{value:saved}]}},loadProvider:async()=>({request:async()=>({owner:{id:'123'},caption:saved.caption,permalink:'https://www.instagram.com/p/fixture/',...actual})})});
  const r=await h(new Request('https://api.statstrade.com.au/v1/instagram/questions/'+topic+'/publication',{method:'POST',body:JSON.stringify({action:'reconcile',mediaId:'789'})}),topic);assert.equal(r.status,409);assert.equal(reconciled,false);
 }
});
