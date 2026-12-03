/** Topic snapshot transport. Private workspace backups are never accepted. */
import {validateHandoff,canonical} from './handoff-v1.mjs';
export const TOPIC_FORMAT='statstrade.newsroom-topic';
export function validateTopicBundle(input){
 if(new TextEncoder().encode(JSON.stringify(input)).length>5000000)throw Error('Topic bundle exceeds 5 MB');
 const keys=['format','version','source_instance','topic','revisions','blocked'];
 if(!input||typeof input!=='object'||Object.keys(input).some(k=>!keys.includes(k))||keys.some(k=>!(k in input)))throw Error('Invalid topic bundle fields');
 if(input.format!==TOPIC_FORMAT||input.version!==2||typeof input.source_instance!=='string'||!input.source_instance||input.source_instance.length>200)throw Error('Invalid topic identity');
 const t=input.topic;
 if(!t||Object.keys(t).some(k=>!['id','headline','summary','subjects','regions'].includes(k))||typeof t.id!=='string'||!t.id||t.id.length>200||typeof t.headline!=='string'||!t.headline.trim()||t.headline.length>400||typeof t.summary!=='string'||t.summary.length>10000)throw Error('Invalid topic metadata');
 for(const field of ['subjects','regions'])if(!Array.isArray(t[field])||t[field].length>30||t[field].some(s=>typeof s!=='string'||!s||s.length>200))throw Error('Invalid topic classification');
 if(!Array.isArray(input.revisions)||input.revisions.length>50||!Array.isArray(input.blocked)||input.blocked.length>100)throw Error('Invalid topic children');
 const ids=new Set();for(const entry of input.revisions){if(!entry||Object.keys(entry).some(k=>!['question_id','bundle'].includes(k))||typeof entry.question_id!=='string'||!entry.question_id||entry.question_id.length>200||ids.has(entry.question_id))throw Error('Duplicate or invalid question');ids.add(entry.question_id);validateHandoff(entry.bundle);if(entry.bundle.source_instance!==input.source_instance)throw Error('Source identity mismatch');}
 for(const b of input.blocked)if(!b||Object.keys(b).some(k=>!['question_id','reason'].includes(k))||typeof b.question_id!=='string'||typeof b.reason!=='string'||b.reason.length>4000)throw Error('Invalid readiness blocker');
 return JSON.parse(canonical(input));
}
