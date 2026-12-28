export const catalogue = [
  ['Engine', 150, 2, 'Acceleration'],
  ['Gearbox', 120, 2, 'Shift recovery'],
  ['Turbocharger', 200, 12, 'Top speed'],
  ['Tyres', 60, 2, 'Loose grip'],
  ['Suspension', 90, 2, 'Corner stability'],
  ['Steering', 70, 2, 'Turn response'],
  ['Front wing', 100, 2, 'Front grip'],
  ['Rear wing', 110, 2, 'Rear stability'],
  ['Lightweight chassis', 160, 2, 'Launch speed'],
  ['Bumper', 80, 2, 'Impact absorption'],
  ['Weapon mount', 180, 7, 'Pulse range'],
  ['Shield generator', 220, 2, 'Shield strength'],
  ['Boost cell', 130, 2, 'Boost duration'],
  ['Pickup magnet', 140, 2, 'Pickup radius'],
  ['Dual pickup rack', 250, 18, 'Second slot recharge'],
] as const
export const tiers = ['Stock', 'Street', 'Sport', 'Pro', 'Elite']
export const branches = ['Performance', 'Handling', 'Aerodynamics', 'Combat', 'Technology']
export const technicians = ['Engine', 'Tyre', 'Aero', 'Weapons', 'Electronics', 'Master']
export const durations = [5, 30, 60, 240]
export const minutes = [0, 5, 30, 120, 480]
export const gains = [0, 0.03, 0.06, 0.1, 0.15]
export const levels = [1, 2, 5, 10, 20]
export const costs = [0, 1, 3, 7, 15]
export const price = (i: number, j: number) =>
  (i === 5 ? [25, 90, 150, 480] : [15, 60, 100, 320])[j]
type Job = {
  kart: number
  index: number
  tier: number
  end: number
  change?: { family: number; option: number }
}
export function newWorkshop() {
  return {
    xp: 0,
    active: [0, 1],
    progress: Array.from({ length: 6 }, () => catalogue.map(() => 0 as number)),
    stock: Array(48).fill(0) as number[],
    job: null as Job | null,
  }
}
export type Workshop = ReturnType<typeof newWorkshop>
export const threshold = (level: number) => (level < 2 ? 0 : 100 + (level - 2) * 200)
export function driver(w: Workshop) {
  return Math.min(25, 1 + Math.floor((w.xp + 100) / 200))
}
export function elite(w: Workshop) {
  return driver(w) >= 25 && [2, 5, 8, 11, 14].every((i) => w.progress.some((row) => row[i] >= 2))
}
export function settle(w: Workshop, now = Date.now()) {
  const job = w.job
  if (!job || job.end > now) return false
  if (!job.change) w.progress[job.kart][job.index] = job.tier
  w.job = null
  return true
}
export function offer(w: Workshop, kart: number, index: number, balance: number) {
  const tier = w.progress[kart][index] + 1
  const [name, base, gate, stat] = catalogue[index]
  const cost = base * (costs[tier] ?? 0)
  const level = Math.max(gate, levels[tier] ?? 0)
  let issue = ''
  if (tier > 4) issue = 'Fully upgraded'
  else if (driver(w) < level) issue = 'Requires driver level ' + level
  else if (index % 3 && !w.progress.some((row) => row[index - 1] >= 1))
    issue = 'Requires Street ' + catalogue[index - 1][0]
  else if (w.job) issue = 'Workshop occupied'
  else if (balance < cost) issue = 'Earn ' + (cost - balance) + ' more Parts'
  return { name, stat, cost, tier, level, issue }
}
export function fit(
  state: { workshop: Workshop; parts: number },
  kart: number,
  index: number,
  now = Date.now()
) {
  const w = state.workshop
  const o = offer(w, kart, index, state.parts)
  if (o.issue || !w.active.includes(kart)) return false
  state.parts -= o.cost
  w.job = { kart, index, tier: o.tier, end: now + minutes[o.tier] * 60000 }
  return true
}
export function speed(w: Workshop, id: number, now = Date.now()) {
  const job = w.job,
    specialist = Math.floor(id / 4)
  if (
    !job ||
    job.change ||
    job.end <= now ||
    !w.stock[id] ||
    (specialist !== 5 && specialist !== Math.floor(job.index / 3))
  )
    return false
  w.stock[id]--
  job.end -= durations[id % 4] * 60000
  settle(w, now)
  return true
}
