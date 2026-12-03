// Server-only Meta publishing transport; durable retries are owned by the store.
export function instagramPublishingProvider({accountId,graphVersion,token,scopes,fetcher=fetch}){
 if(!/^\d{1,40}$/.test(accountId)||!/^v\d+\.\d+$/.test(graphVersion)||!token||!scopes?.includes('instagram_content_publish'))throw Error('Instagram publishing authorization required');
 const id=value=>{if(!/^\d{1,40}$/.test(value||''))throw Error('Invalid Instagram identifier');return value};
 async function request(path,body){
  const response=await fetcher(`https://graph.facebook.com/${graphVersion}/${path}`,{method:body?'POST':'GET',redirect:'manual',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)});
  let value;try{value=await response.json()}catch{throw Error('Instagram response was not confirmed')}
  if(!response.ok||value.error)throw Error('Instagram rejected the publishing request');return value;
 }
 return {
  async createContainer({imageURL,caption,altText}){const image=new URL(imageURL);if(image.protocol!=='https:'||image.origin!=='https://statstrade.com.au')throw Error('Invalid publishing image');return id((await request(accountId+'/media',{image_url:image.href,caption,alt_text:altText})).id)},
  async containerStatus(container){return (await request(id(container)+'?fields=status_code')).status_code},
  async publishContainer(container){return id((await request(accountId+'/media_publish',{creation_id:id(container)})).id)},
  async permalink(media){const value=(await request(id(media)+'?fields=permalink')).permalink;const url=new URL(value);if(url.origin!=='https://www.instagram.com')throw Error('Invalid published post URL');return url.href},
 };
}
