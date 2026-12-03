import {test,expect} from 'vitest';
import {combine} from '../packages/feature/src/home/feed.jsx';
test('a question already included in an issue appears once',()=>{
 const issue={id:'issue-a',forecasts:[{id:'topic-a'}]};const extra={id:'topic-b',issue_id:'issue-b'};
 const rows=combine([issue],[{id:'topic-a',issue_id:'issue-a'},extra,extra]);
 expect(rows).toEqual([{row:issue,issue:true},{row:extra,issue:false}]);
});
test('another question belonging to a displayed issue stays with that issue',()=>{
 expect(combine([{id:'issue-a',forecasts:[]}],[{id:'topic-new',issue_id:'issue-a'}])).toHaveLength(1);
});
test('unrelated questions and an empty feed remain valid',()=>{
 expect(combine([],[])).toEqual([]);expect(combine([],[{id:'a'},{id:'b'}]).map(x=>x.row.id)).toEqual(['a','b']);
});
