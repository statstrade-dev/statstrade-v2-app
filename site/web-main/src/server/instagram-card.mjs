const xml=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function wrap(text){const rows=[];let line='';for(const token of String(text).split(/\s+/)){const letters=Array.from(token);const words=[];while(letters.length>31)words.push(letters.splice(0,31).join(''));if(letters.length)words.push(letters.join(''));for(const word of words){if((line+' '+word).length>31&&line){rows.push(line);line=''}line+=(line?' ':'')+word}}if(line)rows.push(line);return rows}
export function instagramQuestionCard(card){
 if(typeof card.title!=='string'||!card.title.trim()||card.title.length>500)throw Error('Invalid question title');const lines=wrap(card.title),font=Math.min(58,Math.floor(640/(lines.length*1.25)));
 const title=lines.map((line,i)=>`<text x="80" y="${250+i*font*1.25}" font-size="${font}" font-weight="700">${xml(line)}</text>`).join('');
 const closes=new Date(Number(card.closes_at||card.locks_at));if(!Number.isFinite(closes.getTime()))throw Error('Missing question deadline');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#f5f7f6"/><g fill="#174f4d" font-family="Arial,sans-serif"><text x="80" y="100" font-size="28" letter-spacing="4">STATSTRADE · AUSTRALIA</text><path d="M80 150H1000" stroke="#d0ae68" stroke-width="5"/>${title}<text x="80" y="1030" font-size="44" font-weight="700">YES / NO · MAKE YOUR CALL</text><text x="80" y="1100" font-size="28">Comment /yes 5 70% · See caption for funding and rounding</text><text x="80" y="1170" font-size="25">Closes ${xml(closes.toLocaleString('en-AU',{timeZone:'Australia/Melbourne',timeZoneName:'short'}))}</text><text x="80" y="1260" font-size="30">Live tally at statstrade.com.au</text></g></svg>`;
}
export function instagramCardElement(card,h){
 const lines=wrap(card.title),font=Math.min(58,Math.floor(640/(lines.length*1.25)));
 const closes=new Date(Number(card.closes_at||card.locks_at)).toLocaleString('en-AU',{timeZone:'Australia/Melbourne',timeZoneName:'short'});
 return h('div',{style:{width:'100%',height:'100%',display:'flex',flexDirection:'column',padding:80,background:'#f5f7f6',color:'#174f4d',fontFamily:'sans-serif'}},
  h('div',{style:{fontSize:28,letterSpacing:4,paddingBottom:40,borderBottom:'5px solid #d0ae68'}},'STATSTRADE · AUSTRALIA'),
  h('div',{style:{display:'flex',flexDirection:'column',marginTop:60,fontSize:font,fontWeight:700,lineHeight:1.25}},...lines.map((line,i)=>h('div',{key:i},line))),
  h('div',{style:{display:'flex',flexDirection:'column',marginTop:'auto',gap:36}},
   h('div',{style:{fontSize:44,fontWeight:700}},'YES / NO · MAKE YOUR CALL'),
   h('div',{style:{fontSize:25}},'Comment /yes 5 70% · See caption for funding and rounding'),
   h('div',{style:{fontSize:25}},'Closes '+closes),
   h('div',{style:{fontSize:30,marginTop:20}},'Live tally at statstrade.com.au')));
}
async function renderCardJPEG(card){
 // ImageResponse embeds its font and converts glyphs to paths. The serverless
 // Linux image has no system fonts; SVG text through Sharp alone is unsafe.
 const [{ImageResponse},{default:React},{default:sharp}]=await Promise.all([import('@vercel/og'),import('react'),import('sharp')]);
 const png=new ImageResponse(instagramCardElement(card,React.createElement),{width:1080,height:1350});
 return sharp(Buffer.from(await png.arrayBuffer())).jpeg({quality:90}).toBuffer();
}
export async function handleInstagramCard(request,{env=process.env,fetcher=fetch,render}={}){
 const q=new URL(request.url).searchParams,id=q.get('publication')||q.get('topic');if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id||''))return new Response('',{status:400});
 try{
  const key=env.SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_KEY,base=env.SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL;
  const rpc=q.has('publication')?'web_instagram_publication_card':'web_question';
  const headers={apikey:key,'Content-Type':'application/json','Content-Profile':'stats_rpc',...(key?.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})};
  const result=await fetcher(new URL('/rest/v1/rpc/'+rpc,base),{method:'POST',headers,body:JSON.stringify(q.has('publication')?{publication_id:id}:{topic_id:id}),signal:AbortSignal.timeout(8000)});
  if(!result.ok)throw Error('Unavailable');const value=await result.json(),card=q.has('publication')?value:value?.question;
  if(!card?.title)return new Response('',{status:404});
  const svg=instagramQuestionCard(card);const jpeg=render?await render(svg):await renderCardJPEG(card);
  return new Response(jpeg,{headers:{'Content-Type':'image/jpeg','Cache-Control':q.has('publication')?'public,max-age=3600':'public,max-age=60','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response('Card unavailable',{status:503})}
}
