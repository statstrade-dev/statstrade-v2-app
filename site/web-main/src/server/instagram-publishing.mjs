import {runPublication} from '../messaging/publication-workflow.mjs';

export function splitInstagramFunding({amount,remaining,linked,banked}){
 if(!Number.isSafeInteger(amount)||amount<1||!Number.isFinite(remaining)||remaining<0||typeof linked!=='boolean'||!Number.isFinite(banked)||banked<0)throw Error('Invalid funding request');
 const sponsored=Math.min(amount,remaining),bank=amount-sponsored;
 if(bank>0&&(!linked||bank>banked))throw Error('Insufficient points; no entry was committed');
 return {sponsored,banked:bank,total:amount};
}
export function forecastCaption({title,url,caption=''}){
 const destination=new URL(url);if(destination.origin!=='https://statstrade.com.au'||!destination.pathname.startsWith('/questions/'))throw Error('Invalid question URL');
 const text=`${caption.trim()||title}\n\n${url}\n\nFollow @statstrade.com.au to forecast.\nComment /yes 5 70% (5 points, 70% Yes / 30% No).\nGuests: 5 sponsored points per post per Canberra day. Linked members: 10. Linked members use remaining sponsored points first, then banked points. Whole units apply: spend and outcome percentages may round; your receipt shows the actual points and allocation. Requests below one unit are rejected. Each new valid comment commits a new entry. Edits/deletion do not undo committed entries. Live tally and full terms on Statstrade.`;
 if(text.length>2200)throw Error('Caption is too long');return text;
}
export function createInstagramPublisher({store,provider}){
 return input=>runPublication({
  claim:async()=>{
   const record=await store.prepare(input);
   if(record.status!=='published'&&!record.leased)throw Error('Publication is in progress or requires reconciliation');
   return record;
  },
  createContainer:({imageURL,caption,altText})=>provider.createContainer({imageURL,caption,altText}),
  saveContainer:(record,container)=>store.container(record.id,record.lease,container),
  async containerStatus(container){
   let status=await provider.containerStatus(container);
   for(let attempt=0;status==='IN_PROGRESS'&&attempt<3;attempt++){
    await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
    status=await provider.containerStatus(container);
   }
   return status;
  },
  pending(_record,status){
   throw Object.assign(Error('Image processing is not complete'),{retryable:true,resetContainer:['ERROR','EXPIRED'].includes(status)});
  },
  publish:container=>provider.publishContainer(container),
  async complete(record,mediaId){
   return store.published(record.id,record.lease,{mediaId,permalink:await provider.permalink(mediaId)});
  },
  uncertain:record=>store.uncertain(record.id,record.lease),
  async beforePublishFailure(record,stage,error){
   if(stage!=='status'||error.retryable)await store.failed(record.id,record.lease,{retryable:error.retryable===true,resetContainer:error.resetContainer===true});
  },
 });
}
export function createForecastCommentProcessor({store,parse}){
 return async function process(event){
  if(event.kind!=='comment'||event.action!=='add'||!event.sender_id)return {status:'ignored'};
  const forecast=parse(event.text);if(!forecast)return {status:'ignored'};
  // One privileged transaction resolves post/identity, locks wallets+allowance,
  // allocates both funding legs and stores the immutable comment receipt.
  return store.commitComment({appId:event.app_id,accountId:event.account_id,mediaId:event.media_id,commentId:event.comment_id,senderId:event.sender_id,...forecast});
 };
}
