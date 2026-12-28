export const bodies = [
  {
    name: 'Jade Sprint',
    role: 'All-rounder',
    level: 1,
    speed: 101,
    handling: 78,
    attack: 70,
    defence: 70,
    hp: 110,
    turbo: 75,
    bonus: [10, 10, 10],
    special: 'Quick change',
  },
  {
    name: 'Turbo Bug',
    role: 'Launch specialist',
    level: 1,
    speed: 98,
    handling: 84,
    attack: 80,
    defence: 48,
    hp: 90,
    turbo: 96,
    bonus: [25, 0, 0],
    special: 'Rapid fire',
  },
  {
    name: 'Boulder',
    role: 'Heavy tank',
    level: 3,
    speed: 93,
    handling: 58,
    attack: 75,
    defence: 96,
    hp: 155,
    turbo: 52,
    bonus: [0, 25, 0],
    special: 'Watchtower',
  },
  {
    name: 'Slipstream',
    role: 'Straight-line racer',
    level: 5,
    speed: 110,
    handling: 64,
    attack: 58,
    defence: 54,
    hp: 95,
    turbo: 92,
    bonus: [0, 0, 25],
    special: 'Tail guard',
  },
  {
    name: 'Sidewinder',
    role: 'Corner specialist',
    level: 7,
    speed: 99,
    handling: 98,
    attack: 92,
    defence: 56,
    hp: 95,
    turbo: 68,
    bonus: [15, 0, 15],
    special: 'Crossfire',
  },
  {
    name: 'Comet',
    role: 'Drift specialist',
    level: 10,
    speed: 104,
    handling: 87,
    attack: 65,
    defence: 60,
    hp: 90,
    turbo: 100,
    bonus: [0, 15, 15],
    special: 'Afterglow',
  },
]
export type StockBody = (typeof bodies)[number]
export function mountBonus(b: StockBody) {
  return b.bonus
    .map((v, i) => (v ? ['Front', 'Roof', 'Rear'][i] + ' −' + v + '%' : ''))
    .filter(Boolean)
    .join(' · ')
}
export function damage(attacker: StockBody, defender: StockBody, power: number) {
  return Math.max(
    1,
    Math.round(power * (0.5 + attacker.attack / 140) * (1.35 - defender.defence / 200))
  )
}
