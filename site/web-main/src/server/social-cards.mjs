import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const origin='https://statstrade.com.au';
const clean=(value,max)=>String(value||'').replace(/<[^>]*>/g,' ').replace(/[#*_`]/g,'').replace(/\s+/g,' ').trim().slice(0,max);
const generic={title:'Statstrade',description:'Australian politics, economy and business. News, evidence and public forecasts.',label:'Australia',url:origin+'/'};
export function createShareLoader({env=process.env,fetchImpl=fetch}={}){
 return async(kind,id)=>{
  if(!['issue','topic'].includes(kind)||typeof id!=='string'||!(/^[A-Za-z0-9_-]{1,80}$/).test(id)||(kind==='topic'&&!/^[0-9a-f-]{36}$/i.test(id)))return null;
  const base=env.SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL;const key=env.SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_KEY;
  if(!base||!key)throw Error('Public data unavailable');
  const name=kind==='issue'?'web_civic_snapshot':'web_question';
  const body=kind==='issue'?{page_key:'issue',org_id:null,params:{issue_id:id}}:{topic_id:id};
  const headers={apikey:key,'Content-Type':'application/json','Accept-Profile':'stats_rpc','Content-Profile':'stats_rpc'};
  // A legacy local/hosted anon JWT is also the bearer token. Publishable keys use apikey only.
  if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
  const response=await fetchImpl(new URL('/rest/v1/rpc/'+name,base),{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(7000),cache:'no-store'});
  if(!response.ok)throw Error('Public data unavailable');
  const data=await response.json();const item=kind==='issue'?data?.issue:data?.question;
  if(!item?.title||item.status==='draft'||item.is_archived)return null;
  const slug=kind==='issue'?(item.shortcode||item.id||id):(item.id||id);
  const result={title:clean(item.title,240),description:clean(item.summary||item.description,260),label:clean((item.subjects||[]).slice(0,2).join(' · ')||(kind==='issue'?'Storyline briefing':'Public forecast'),70),url:origin+(kind==='issue'?'/research/':'/topics/')+encodeURIComponent(slug)};
  const image=item.image;
  if(typeof image?.path==='string'&&/^[A-Za-z0-9][A-Za-z0-9/_.-]{0,600}$/.test(image.path)&&!image.path.split('/').some(part=>part==='..'||part==='.')){
   result.artwork={url:new URL('/storage/v1/object/public/statstrade-reader-published/'+image.path.split('/').map(encodeURIComponent).join('/'),base).href,alt:clean(image.alt,200),credit:clean(image.credit,140)};
  }
  result.version=createHash('sha256').update('statstrade-og-v2:'+JSON.stringify(result)).digest('hex').slice(0,12);
  result.image=origin+'/api/og?kind='+kind+'&id='+encodeURIComponent(id)+'&v='+result.version;
  return result;
 };
}
export async function loadSharePage(kind,id){try{return {props:{share:await createShareLoader()(kind,id)}}}catch{return {props:{share:null}}}}
export function cardElement(card,logo,h){
 if(card.artwork?.data){const fontSize=card.title.length>160?34:card.title.length>100?40:50;
  return h('div',{style:{width:'100%',height:'100%',display:'flex',background:'#f3f6f5',color:'#193b3b',fontFamily:'sans-serif',borderTop:'12px solid #174f4d'}},
   h('div',{style:{width:690,padding:'36px 42px',display:'flex',flexDirection:'column'}},
    h('div',{style:{display:'flex',alignItems:'center',gap:14,fontSize:24}},logo?h('img',{src:logo,width:42,height:44}):null,h('span',{},'statstrade.com.au')),
    h('div',{style:{display:'flex',flexDirection:'column',justifyContent:'center',flex:1}},h('div',{style:{fontSize:18,color:'#4b6262',marginBottom:18}},card.label),h('div',{style:{fontSize,fontWeight:700,lineHeight:1.12}},clean(card.title,200)+(card.title.length>200?'…':'')),card.description?h('div',{style:{fontSize:21,lineHeight:1.35,marginTop:20,color:'#4b6262'}},clean(card.description,140)+(card.description.length>140?'…':'')):null),
    h('div',{style:{display:'flex',fontSize:18,borderTop:'2px solid #bdccc8',paddingTop:18}},'News · Evidence · Public forecasts')),
   h('div',{style:{width:510,height:618,display:'flex',position:'relative'}},h('img',{src:card.artwork.data,width:510,height:618,style:{objectFit:'cover'}}),card.artwork.credit?.includes('AI-generated')?h('div',{style:{position:'absolute',bottom:16,right:16,background:'#193b3b',color:'#fff',padding:'6px 10px',fontSize:16}},'Illustration'):null));
 }
 const fontSize=card.title.length>180?42:card.title.length>110?50:62;return h('div',{style:{width:'100%',height:'100%',background:'#f3f6f5',color:'#193b3b',display:'flex',flexDirection:'column',padding:'48px 58px',borderTop:'12px solid #174f4d',fontFamily:'sans-serif'}},
 h('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:26}},h('div',{style:{display:'flex',alignItems:'center',gap:18}},logo?h('img',{src:logo,width:54,height:56}):null,h('span',{},'statstrade.com.au')),h('span',{style:{fontSize:22,color:'#4b6262'}},card.label)),
 h('div',{style:{display:'flex',flexDirection:'column',justifyContent:'center',flex:1}},h('div',{style:{fontSize,fontWeight:700,lineHeight:1.12,letterSpacing:-1}},card.title),card.description?h('div',{style:{fontSize:26,lineHeight:1.4,color:'#4b6262',marginTop:24}},card.description):null),
 h('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',borderTop:'2px solid #bdccc8',paddingTop:20,fontSize:21}},h('span',{},'News · Evidence · Public forecasts'),h('div',{style:{height:8,width:110,background:'#d0ae68'}})));
}
export async function handleShareImage(request){const q=new URL(request.url).searchParams;let card=generic;let cache='public, max-age=0, s-maxage=300';try{if(q.has('kind')){card=await createShareLoader()(q.get('kind'),q.get('id'));if(!card)return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store','Netlify-Vary':'query=kind|id|v'}})}}catch{card=generic;cache='no-store'}let logo;try{logo='data:image/svg+xml;base64,'+(await readFile(path.join(process.cwd(),'public/statstrade-mark.svg'))).toString('base64')}catch{}
 card=await prepareArtwork(card);
 const [{ImageResponse},{default:React}]=await Promise.all([import('@vercel/og'),import('react')]);
 return new ImageResponse(cardElement(card,logo,React.createElement),{width:1200,height:630,headers:{'Cache-Control':cache,'Netlify-Vary':'query=kind|id|v'}});
}

export async function prepareArtwork(card,{fetchImpl=fetch,normalizeImage}={}){
 if(!card.artwork?.url)return card;
 try{
  const response=await fetchImpl(card.artwork.url,{signal:AbortSignal.timeout(5000),redirect:'error'});
  const type=(response.headers.get('content-type')||'').split(';')[0];
  if(!response.ok||!['image/png','image/jpeg','image/webp'].includes(type)||Number(response.headers.get('content-length'))>6291456)throw Error('Artwork unavailable');
  const reader=response.body.getReader(),chunks=[];let size=0;
  for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>6291456){await reader.cancel();throw Error('Artwork too large')}chunks.push(Buffer.from(value))}
  let bytes=Buffer.concat(chunks),mime=type;
  if(type==='image/webp'){const convert=normalizeImage||async function(input){const {default:sharp}=await import('sharp');return sharp(input,{limitInputPixels:40000000}).resize({width:1200,height:1200,fit:'inside',withoutEnlargement:true}).png().toBuffer()};bytes=await convert(bytes);mime='image/png'}
  return {...card,artwork:{...card.artwork,data:'data:'+mime+';base64,'+bytes.toString('base64')}};
 }catch{return {...card,artwork:null}}
}

// Resolve only published, reader-visible Storylines. An unavailable resolver
// must not be interpreted as a missing alias.
export async function loadResearchSharePage(context) {
  const slug = context.params.slug;
  if (typeof slug !== 'string' || slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    return {notFound: true};
  const base = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY;
  if (!base || !key) throw Error('Public data unavailable');
  const headers = {apikey: key, 'Content-Type': 'application/json', 'Accept-Profile': 'stats_rpc', 'Content-Profile': 'stats_rpc'};
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
  const response = await fetch(new URL('/rest/v1/rpc/web_storyline_shortcode', base), {
    method: 'POST', headers, body: JSON.stringify({slug}), signal: AbortSignal.timeout(7000), cache: 'no-store',
  });
  if (!response.ok) throw Error('Storyline link lookup unavailable');
  const shortcode = await response.json();
  if (typeof shortcode !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(shortcode)) return {notFound: true};
  return {redirect: {destination: '/research/' + encodeURIComponent(shortcode), permanent: true}};
}
