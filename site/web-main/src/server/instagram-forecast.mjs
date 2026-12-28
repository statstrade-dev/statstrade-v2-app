// Instagram syntax and presentation. Allocation and delivery authority stay server-side.
export const INSTAGRAM_DAILY_POST_LIMITS = Object.freeze({guest:5, member:10})
export const GUEST_DAILY_POST_LIMIT = INSTAGRAM_DAILY_POST_LIMITS.guest
export function parseForecastComment(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > 2200) return null
  const match = /^\s*\/(yes|no)\s+([1-9]\d*)(?:\s+(100|[1-9]?\d)%(?:\s+([\s\S]*))?)?\s*$/i.exec(text)
  if (!match) return null
  const amount = Number(match[2]), percent = match[3] == null ? 100 : Number(match[3])
  if (!Number.isSafeInteger(amount)) return null
  return {amount, yesPercent: match[1].toLowerCase() === 'yes' ? percent : 100 - percent, commentary: (match[4] || '').trim()}
}
export function guestDay(timestamp) {
  const date = new Date(timestamp)
  if (!Number.isFinite(date.getTime())) throw Error('Invalid event time')
  return new Intl.DateTimeFormat('en-CA', {timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)
}
export function instagramCommentAllowance({connected, committed, requested}) {
  if (typeof connected !== 'boolean' || !Number.isFinite(committed) || committed < 0 || !Number.isSafeInteger(requested) || requested < 1) throw Error('Invalid allowance input')
  const limit = connected ? INSTAGRAM_DAILY_POST_LIMITS.member : INSTAGRAM_DAILY_POST_LIMITS.guest
  const remaining = Math.max(0, limit - committed)
  return {allowed:requested <= remaining, remaining}
}
// The allowance is an entitlement to sponsored entry funding, not a wallet top-up.
export function instagramFundingPolicy({connected}) {
  if (typeof connected !== 'boolean') throw Error('Verified connection status required')
  return Object.freeze({dailyPostLimit:connected ? 10 : 5, payer:'platform_issuer', funding:'mint_on_commit', bankDebit:0,
    unusedAllowanceBanks:false, payoutBeneficiary:connected ? 'linked_member' : 'platform_treasury',
    guestPayoutEligibilityPermanent:!connected})
}
export function guestAllowance(values) {
  return instagramCommentAllowance({...values, connected:false})
}
const xml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
function number(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw Error('Invalid receipt amount')
  return value.toLocaleString('en-AU', {maximumFractionDigits:4})
}
export function validateReceipt(r) {
  if (!r || !/^[A-Za-z0-9_-]{4,80}$/.test(r.reference || '') || typeof r.title !== 'string' || !r.title.trim() || r.title.length>500 || !['member','guest'].includes(r.kind)) throw Error('Invalid receipt')
  for (const key of ['spent','yesPoints','noPoints','bonusShares','yesPayout','noPayout']) number(r[key])
  if (Math.abs(r.yesPoints+r.noPoints-r.spent)>1e-8) throw Error('Receipt split mismatch')
  if (r.kind==='guest' && r.spent>GUEST_DAILY_POST_LIMIT) throw Error('Invalid guest receipt')
  if (!Number.isFinite(new Date(r.committedAt).getTime())) throw Error('Invalid receipt time')
  return r
}
export function publicConfirmation(receipt, delivery='unavailable') {
  const r=validateReceipt(receipt)
  const lines=[`✓ Locked. ${number(r.spent)} Statstrade points.`,`Yes ${number(r.yesPoints)} / No ${number(r.noPoints)}.`,`Receipt ${r.reference}.`]
  if(r.kind==='guest') lines.push('Sponsored guest forecast.')
  if(delivery==='image_accepted')lines.push('Your visual receipt is in DMs.')
  else if(delivery==='text_accepted')lines.push('Your receipt link was sent privately.')
  return lines.join('\n')
}
function wrap(text, limit=42) {
  const lines=[]; let current=''
  for(const token of text.split(/\s+/)){const letters=Array.from(token);while(letters.length>limit){if(current){lines.push(current);current=''}lines.push(letters.splice(0,limit).join(''))}const word=letters.join('');if(current && current.length+word.length+1>limit){lines.push(current);current=''}current+=(current?' ':'')+word}
  if(current)lines.push(current)
  return lines
}
export function receiptSvg(receipt) {
  const r=validateReceipt(receipt), lines=wrap(r.title), contentHeight=lines.length*58, time=new Date(r.committedAt).toISOString()
  const height=Math.max(1350,1080+contentHeight)
  const text=(x,y,value,size=32,color='#174f4d')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${xml(value)}</text>`
  const y=250+contentHeight
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}" viewBox="0 0 1080 ${height}" role="img" aria-label="${xml('Statstrade receipt '+r.reference)}"><rect width="1080" height="${height}" fill="white"/><g font-family="DM Sans,Arial,sans-serif">${text(72,100,'STATSTRADE AUSTRALIA',26)}${text(72,160,`RECEIPT ${r.reference}`,26)}${lines.map((line,i)=>text(72,250+i*58,line,42)).join('')}<path d="M72 ${y}H1008" stroke="#bdccc8"/>${text(72,y+85,`${number(r.spent)} points committed`,48)}${text(72,y+165,`YES ${number(r.yesPoints)}`,40)}${text(570,y+165,`NO ${number(r.noPoints)}`,40)}<rect x="72" y="${y+210}" width="936" height="125" rx="12" fill="#f6f0e3"/>${text(100,y+263,`+${number(r.bonusShares)} bonus shares`,34)}${text(100,y+309,'Vesting bonus at entry',24)}${text(72,y+410,r.kind==='guest'?'Sponsored guest forecast':'Member forecast',30)}${text(72,y+485,'Recorded allocation · snapshot at commitment',24)}${text(72,y+555,time,24)}${text(72,y+610,'statstrade.com.au',26)}</g></svg>`
}
