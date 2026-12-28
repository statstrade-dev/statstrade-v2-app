export const design = {
  families: [
    'Tyres',
    'Engine',
    'Gearbox',
    'Suspension',
    'Brakes',
    'Chassis',
    'Front wing',
    'Rear wing',
    'Cooling',
    'Boost',
    'Armour',
  ],
  options: [
    [
      'Soft slicks',
      'Medium slicks',
      'Hard slicks',
      'Gravel',
      'Sand',
      'Intermediate',
      'Full wet',
      'Drift compound',
      'Reinforced',
    ],
    [
      'Two-stroke',
      'Four-stroke',
      'High RPM',
      'Turbocharged',
      'High torque',
      'High speed',
      'Regenerative',
      'Performance hybrid',
    ],
    ['Short ratio', 'Long ratio', 'Close ratio', 'Variable'],
    ['Soft', 'Stiff', 'Adjustable', 'Off-road'],
    ['Standard disc', 'Racing disc', 'Composite', 'Regenerative'],
    ['Lightweight', 'Reinforced', 'Balanced', 'Wide-track'],
    ['Low drag', 'High downforce', 'Adjustable'],
    ['Sprint', 'Cornering', 'Active aero'],
    ['Air', 'Liquid', 'Enhanced race'],
    ['Burst', 'Extended', 'Regenerative'],
    ['Light panels', 'Reinforced bumpers', 'Energy shields'],
  ],
  weapons: [
    [
      'Foam Blaster',
      'Paint Cannon',
      'Pulse Launcher',
      'Frost Blaster',
      'Magnet Hook',
      'Electric Arc',
      'Bubble Launcher',
    ],
    [
      'Scanner',
      'Shield Dome',
      'Drone Companion',
      'Pulse Beacon',
      'Repair Drone',
      'Gravity Field',
      'Phantom Projector',
    ],
    [
      'Oil Pod',
      'Smoke Trail',
      'Glue Trap',
      'Spring Pad',
      'Ice Trail',
      'Magnetic Brake',
      'Reflector',
    ],
  ],
  effects: [
    [
      'Slow a rival',
      'Splash a visor',
      'Nudge sideways',
      'Cut grip',
      'Tow into a draft',
      'Interrupt boost',
      'Lift briefly',
    ],
    [
      'Reveal hazards',
      'Block one hit',
      'Collect at range',
      'Delay recharge',
      'Restore durability',
      'Slow nearby karts',
      'Decoy a rival',
    ],
    [
      'Leave a slick',
      'Cloud the road',
      'Slow pursuers',
      'Bounce sideways',
      'Reduce grip',
      'Brake a pursuer',
      'Return a hit',
    ],
  ],
  costs: [
    [150, 220, 400, 550, 750, 950, 1400],
    [200, 350, 500, 800, 1000, 1600, 2200],
    [120, 180, 300, 450, 600, 900, 1300],
  ],
  locks: [
    [3, 4, 6, 8, 10, 12, 15],
    [4, 6, 8, 10, 12, 16, 20],
    [3, 4, 6, 7, 9, 12, 15],
  ],
  benefit: [
    [
      'Dry grip · fast wear',
      'Balanced dry grip',
      'Long life · slow warm-up',
      'Loose grip · drag',
      'Soft ground · drag',
      'Damp grip · less dry grip',
      'Rain grip · dry wear',
      'Drift charge · less grip',
      'Impact protection · weight',
    ],
    [
      'Fast launch · heat',
      'Steady torque · weight',
      'Peak speed · heat',
      'Top speed · lag',
      'Instant launch · drain',
      'Fast straight · heat',
      'Brake recovery · weight',
      'Mixed power · cooling',
    ],
    ['Launch', 'Top speed', 'Corner exit', 'Flexibility'],
    ['Bumps', 'Turn-in', 'Balance', 'Loose grip'],
    ['Control', 'Stopping', 'Low weight', 'Recovery'],
    ['Launch', 'Durability', 'Stability', 'Corner grip'],
    ['Top speed', 'Turn-in', 'Balance'],
    ['Top speed', 'Corner grip', 'Adaptive grip'],
    ['Low weight', 'Heat control', 'High heat control'],
    ['Power', 'Duration', 'Recharge'],
    ['Low weight', 'Impact protection', 'Energy defence'],
  ],
  tyrePrice: [180, 120, 150, 240, 320, 280, 420, 500, 650],
  slots: ['Front', 'Roof', 'Rear'],
  dur: [1, 5, 15, 30, 60, 180, 240, 480],
}
export const {
  families,
  options,
  slots,
  weapons,
  locks,
  costs: weaponCost,
  effects,
  benefit,
  tyrePrice,
  dur,
} = design
export const branchesByFamily = [1, 0, 0, 1, 1, 2, 2, 2, 0, 4, 3]
export const unlockMount = [3, 7, 4, 10, 3, 8]
export const fee = (i: number, j: number) => (i ? 120 + i * 20 + j * 80 : tyrePrice[j])
export const setupNames = ['Circuit', 'Wet', 'Drift', 'Battle']
export const tuning = ['Recharge', 'Reach', 'Effect']
export function createSetup() {
  return {
    parts: families.map(() => -1),
    mounts: unlockMount.map(() => -1),
    mods: unlockMount.map(() => 0),
  }
}
export type Setup = ReturnType<typeof createSetup>
export function createEngineering() {
  return {
    karts: Array.from({ length: 6 }, () => ({
      setup: createSetup(),
      owned: [] as string[],
      saved: {} as Record<string, Setup>,
    })),
    weapons: [] as string[],
    mounts: [] as string[],
  }
}
export function limits(setup: Setup) {
  const weight = setup.mounts.reduce(
    (total, id, i) => total + (id < 0 ? 0 : 4 + id + (i === 2 || i === 3 ? 2 : 0)),
    0
  )
  const energy = setup.mounts.reduce((total, id) => total + (id < 0 ? 0 : 7 + id * 2), 0)
  return { weight, energy, ok: weight <= 60 && energy <= 90 }
}
// Keep old slots in their original order so inventory saves are lossless.
export function stockId(group: number, mins: number) {
  const old = [5, 30, 60, 240].indexOf(mins)
  return old < 0 ? 24 + group * 4 + [1, 15, 180, 480].indexOf(mins) : group * 4 + old
}
export function stackInfo(id: number) {
  return {
    group: Math.floor((id % 24) / 4),
    mins: (id < 24 ? [5, 30, 60, 240] : [1, 15, 180, 480])[id % 4],
  }
}
export function suggest(stock: number[], group: number, remaining: number) {
  const selection = stock.map(() => 0)
  for (const g of [group, 5])
    for (const mins of [...dur].reverse()) {
      const id = stockId(g, mins),
        count = Math.min(stock[id] || 0, Math.floor(remaining / mins))
      selection[id] = count
      remaining -= count * mins
    }
  return selection
}
export function useStack(stock: number[], group: number, selection: number[]) {
  let total = 0
  if (selection.length !== stock.length) return 0
  for (const [i, n] of selection.entries()) {
    if (!n) continue
    const { group: g, mins } = stackInfo(i)
    if ((g !== group && g !== 5) || !Number.isSafeInteger(n) || n < 0 || n > stock[i]) return 0
    total += mins * n
  }
  selection.forEach((n, i) => (stock[i] -= n))
  return total
}
