import test from 'node:test';import assert from 'node:assert/strict';
import {parseForecastComment,guestDay,guestAllowance,instagramCommentAllowance,instagramFundingPolicy,publicConfirmation,receiptSvg} from '../instagram-forecast.mjs';
const receipt={reference:'R7K2',title:'Will the RBA cut? <script>alert(1)</script>',kind:'member',spent:50,yesPoints:35,noPoints:15,bonusShares:4,yesPayout:418,noPayout:176,committedAt:'2026-11-29T00:00:00Z'};
test('commands bind percentages to the named outcome and accept optional commentary',()=>{assert.deepEqual(parseForecastComment('/yes 50 70%'),{amount:50,yesPercent:70,commentary:''});assert.deepEqual(parseForecastComment('/NO 5 70% my view'),{amount:5,yesPercent:30,commentary:'my view'});for(const text of ['/yes 0 70%','/yes 50 101%','hello /yes 50 70%','/yes 50 70%evil','/yes 50.2 70%','/yes 999999999999999999999 70%'])assert.equal(parseForecastComment(text),null)});
test('guest cap is cumulative and never clamps an oversized request',()=>{assert.deepEqual(guestAllowance({committed:3,requested:2}),{allowed:true,remaining:2});assert.equal(guestAllowance({committed:3,requested:3}).allowed,false);assert.equal(guestAllowance({committed:5,requested:1}).allowed,false)});
test('daily allowance uses Canberra day boundaries including daylight saving',()=>{assert.equal(guestDay('2026-11-28T12:59:59Z'),'2026-11-28');assert.equal(guestDay('2026-11-28T13:00:00Z'),'2026-11-29')});
test('public reply only claims delivery after the matching accepted send',()=>{assert.ok(!publicConfirmation(receipt).includes('DMs'));assert.match(publicConfirmation(receipt,'image_accepted'),/visual receipt is in DMs/);assert.match(publicConfirmation(receipt,'text_accepted'),/link was sent privately/);assert.ok(!publicConfirmation(receipt,'uncertain').includes('DMs'))});
test('receipt shows the recorded forecast without payout language',()=>{const svg=receiptSvg(receipt);assert.ok(!svg.includes('<script>'));assert.match(svg,/&lt;script&gt;/);assert.doesNotMatch(svg,/payout|winnings|418|176/i);assert.match(svg,/4 bonus shares/);const guest={...receipt,kind:'guest',spent:5,yesPoints:3,noPoints:2};assert.match(receiptSvg(guest),/Sponsored guest forecast/);assert.doesNotMatch(publicConfirmation(guest),/payout|winnings|treasury/i);assert.throws(()=>receiptSvg({...receipt,noPoints:20}),/split mismatch/)});

test('linked comment allowance is cumulative at ten points without clamping',()=>{
 assert.deepEqual(instagramCommentAllowance({connected:true,committed:7,requested:3}),{allowed:true,remaining:3});
 assert.equal(instagramCommentAllowance({connected:true,committed:7,requested:4}).allowed,false);
 assert.equal(instagramCommentAllowance({connected:true,committed:10,requested:1}).allowed,false);
 assert.throws(()=>instagramCommentAllowance({connected:'true',committed:0,requested:1}),/Invalid allowance/);
});

test('both comment allowances are extra sponsored points and do not debit or top up the bank',()=>{
 for(const connected of [false,true]){
  const policy=instagramFundingPolicy({connected});
  assert.equal(policy.bankDebit,0);assert.equal(policy.unusedAllowanceBanks,false);assert.equal(policy.payer,'platform_issuer');assert.equal(policy.funding,'mint_on_commit');
  assert.equal(policy.dailyPostLimit,connected?10:5);assert.equal(policy.payoutBeneficiary,connected?'linked_member':'platform_treasury');
 }
 assert.throws(()=>instagramFundingPolicy({connected:1}),/Verified connection/);
});

test('shorthand forecasts default to full direction and reject malformed percentages',()=>{assert.equal(parseForecastComment('/yes 1').yesPercent,100);assert.equal(parseForecastComment('/no 1').yesPercent,0);assert.equal(parseForecastComment('/yes 1 101%'),null)});
