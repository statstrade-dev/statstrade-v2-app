import {randomUUID} from 'node:crypto';
export async function handleEditorialMedia({request,operation,actor,token,rpc,env,fetchImpl,transform}){
 const base=env.SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL,secret=env.SUPABASE_SECRET_KEY||env.SUPABASE_SERVICE_ROLE_KEY;
 if(!secret)return Response.json({error:'Editorial media storage is not configured'},{status:503});
 const storage=async(path,options={})=>{const res=await fetchImpl(new URL('/storage/v1/'+path,base),{...options,signal:AbortSignal.timeout(30000),headers:{apikey:secret,Authorization:'Bearer '+secret,...options.headers}});if(!res.ok)throw Error('Media storage request failed');return res};
 const metadata=(op,m)=>rpc('web_reader_media',{actor_id:actor,operation:op,m},token);
 if(operation==='media-upload'){
  const form=await request.formData(),publication_id=String(form.get('publication_id')||''),file=form.get('image'),alt=String(form.get('alt')||'').trim(),credit=String(form.get('credit')||'').trim();
  if(!file||typeof file.arrayBuffer!=='function'||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>4*1024*1024||!alt||alt.length>1000||!credit||credit.length>1000||form.get('rights')!=='true')return Response.json({error:'Choose a JPEG, PNG or WebP under 4 MB, supply alt text and credit, and confirm publication rights'},{status:400});
  await metadata('get',{publication_id});
  const input=Buffer.from(await file.arrayBuffer());const normalise=transform||(async(bytes)=>(await import('sharp')).default(bytes,{limitInputPixels:40000000}).rotate().resize({width:1600,withoutEnlargement:true}).webp({quality:82}).toBuffer());
  const bytes=await normalise(input),path=publication_id+'/'+randomUUID()+'.webp';
  await storage('object/statstrade-reader-drafts/'+path,{method:'POST',headers:{'Content-Type':'image/webp','x-upsert':'false'},body:bytes});
  const media=await metadata('save',{publication_id,path,alt,credit});
  const signed=await(await storage('object/sign/statstrade-reader-drafts/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({expiresIn:120})})).json();
  return Response.json({...media,preview_url:new URL('/storage/v1'+(signed.signedURL||signed.signedUrl),base).href});
 }
 if(operation==='media-publish'){
  const input=await request.json();const media=await metadata('get',{publication_id:input.publication_id});if(!media.draft_path)return Response.json({error:'Upload and preview an image first'},{status:400});
  const bytes=await(await storage('object/statstrade-reader-drafts/'+media.draft_path)).arrayBuffer();
  await storage('object/statstrade-reader-published/'+media.draft_path,{method:'POST',headers:{'Content-Type':'image/webp','x-upsert':'true'},body:bytes});
  try{return Response.json(await metadata('publish',{publication_id:input.publication_id}));}catch(error){if(media.public_path!==media.draft_path)await storage('object/statstrade-reader-published',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:[media.draft_path]})}).catch(()=>{});throw error;}
 }
 return Response.json({error:'Unknown media operation'},{status:404});
}
