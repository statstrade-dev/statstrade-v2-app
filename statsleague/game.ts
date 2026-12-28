import { bodies, mountBonus, damage } from './bodies'
import {
  families,
  options,
  slots,
  weapons,
  locks,
  weaponCost,
  effects,
  benefit,
  dur,
  branchesByFamily,
  unlockMount,
  fee,
  setupNames,
  tuning,
  createEngineering,
  limits,
  stockId,
  stackInfo,
  suggest,
  useStack,
} from './engineering'
import {
  catalogue,
  tiers,
  technicians,
  gains,
  durations,
  threshold,
  price,
  newWorkshop,
  driver,
  elite,
  settle,
  fit,
  speed,
} from './workshop'
import * as T from 'three'
import { kart, road, path, names, paints, tracks } from './models'
const $ = (id: string) => document.getElementById(id)!
const ui = document.querySelector('section')!
const key = 'statsleague-v1'
const profile = {
  engineering: createEngineering(),
  workshop: newWorkshop(),
  parts: 120,
  choice: 0,
  gear: [false, false, false, false],
  owned: [false, false, false, false],
  best: {} as Record<string, number>,
  crew: false,
  finishes: 0,
  day: '',
  wins: 0,
}
try {
  Object.assign(profile, JSON.parse(localStorage.getItem(key) || '{}'))
} catch {}
const w = profile.workshop
if (!w.active.includes(profile.choice)) w.active = [profile.choice, 0]
while (w.stock.length < 48) w.stock.push(0)
finishWork()
if (w.job?.kart === profile.choice) profile.choice = w.active.find((i) => i !== profile.choice)!
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(profile))
  } catch {
    $('parts').textContent = 'Session only'
  }
}
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio))
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(47, 1, 0.15, 450)
const sun = new T.DirectionalLight(0xfff6df, 2.5)
sun.position.set(33, 60, -35)
scene.add(new T.HemisphereLight(0xeaffff, 0xc5bbb2, 2), sun)
const canvas = renderer.domElement
$('preview').append(canvas)
function size() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', size)
const fleet = names.map((_, i) => kart(i))
const kitColours = [0x839697, 0x65df92, 0x51aaff, 0xb885fb, 0xffc536]
const kitMaterials = kitColours.map(
  (color) => new T.MeshStandardMaterial({ color, metalness: 0.35 })
)
const fittingBox = new T.BoxGeometry()
const fittingRing = new T.TorusGeometry(0.27, 0.042, 6, 20)
function showFittings(model: T.Group, standardKart = false, devices = true) {
  const index = fleet.indexOf(model)
  if (index < 0) return
  const old = model.getObjectByName('Workshop fittings')
  old?.removeFromParent()
  if (standardKart) return
  const fittings = new T.Group()
  fittings.name = 'Workshop fittings'
  const progress = w.progress[index]
  function trim(
    part: number,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number
  ) {
    const tier = part === -1 ? 4 : progress[part]
    if (!tier) return
    const m = new T.Mesh(fittingBox, kitMaterials[tier])
    m.position.set(x, y, z)
    m.scale.set(width, height, depth)
    fittings.add(m)
  }
  for (const side of [-1, 1]) {
    if (progress[3])
      for (const z of [-0.76, 0.74]) {
        const rim = new T.Mesh(fittingRing, kitMaterials[progress[3]])
        rim.rotation.y = Math.PI / 2
        rim.position.set(1.06 * side, 0.38, z)
        fittings.add(rim)
      }
    trim(0, side * 0.57, 0.89, -0.78, 0.25, 0.24, 0.32)
    trim(2, side * 0.58, 0.75, -1.1, 0.18, 0.18, 0.32)
    trim(4, side * 0.75, 0.62, 0.63, 0.13, 0.25, 0.15)
    trim(8, side * 0.86, 0.39, 0, 0.11, 0.13, 0.82)
    trim(10, side * 0.73, 0.81, 0.05, 0.2, 0.16, 0.44)
    trim(12, side * 0.38, 0.62, -1.2, 0.18, 0.16, 0.13)
    trim(13, side * 0.49, 0.66, 1.07, 0.17, 0.14, 0.22)
    if (elite(w)) trim(-1, side * 0.93, 0.61, 0, 0.08, 0.27, 0.92)
  }
  trim(1, 0, 0.68, -1.03, 0.44, 0.23, 0.22)
  trim(5, 0, 1, 0.47, 0.69, 0.08, 0.1)
  trim(6, 0, 0.67, 1.24, 1.85, 0.09, 0.23)
  trim(7, 0, 1.18, -1.02, 1.95, 0.12, 0.44)
  trim(7, 0, 0.94, -1.02, 0.19, 0.48, 0.15)
  trim(9, 0, 0.49, 1.31, 1.82, 0.19, 0.13)
  trim(11, 0, 0.87, -0.91, 0.32, 0.25, 0.28)
  trim(14, 0, 0.37, -1.24, 0.84, 0.15, 0.14)
  if (devices)
    profile.engineering.karts[index].setup.mounts.forEach((id, i) => {
      if (id < 0) return
      const side = i % 2 ? 1 : -1,
        g = Math.floor(i / 2),
        z = [1.18, -0.48, -1.15][g],
        x = side * 0.72,
        y = g === 1 ? 2.13 : 0.92
      if (g === 1) {
        trim(-1, x, 1.38, z, 0.07, 1.5, 0.07)
        trim(-1, 0, y, z, 1.5, 0.07, 0.07)
      }
      const shell = new T.Mesh(fittingBox, kitMaterials[1 + (id % 4)])
      shell.position.set(x, y, z)
      shell.scale.set(0.31, 0.29, 0.38 + 0.035 * id)
      fittings.add(shell)
      trim(-1, x, y, z + (g === 2 ? -0.29 : 0.29), 0.16, 0.16, 0.27)
    })
  model.add(fittings)
}
const courses = new Map<number, T.Group>()
function circuit(i: number) {
  if (!courses.has(i)) courses.set(i, road(i))
  return courses.get(i)!
}
let selected = 0,
  mode = 'Arcade',
  running = false,
  paused = false,
  preview: T.Group | null = null
let track: T.Group
const input = new Set<string>()
const items = ['Launch Cell', 'Bumper Guard', 'Grip Patch', 'Pulse Wave', 'Slipstream', 'Oil Pod']
const descriptions = [
  'Burst forward',
  'Shield one collision',
  'Grip through a turn',
  'Push rivals aside',
  'Draft behind a rival',
  'Drop a slippery patch',
]
const specs = bodies.map((b) => b.role)
const upgrades = ['All-Terrain tires', 'Long Run motor', 'Steady chassis', 'Extended Cell']
const standard = ['Apex Slicks', 'Sprint Coil', 'Nimble frame', 'Quick Charge']
const time = (s: number) => Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0')
function btn(label: string, fn: () => void, main = false, note = '', container: HTMLElement = ui) {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = fn
  if (note) {
    const t = document.createElement('small')
    t.textContent = note
    b.append(t)
  }
  if (main) b.className = 'primary'
  container.append(b)
  return b
}
function info(s: string) {
  const t = document.createElement('p')
  t.textContent = s
  ui.append(t)
}
function display(name: string, model: T.Group | null = null, map = false) {
  document.body.classList.remove('driving')
  $('preview').append(canvas)
  if (preview) scene.remove(preview)
  preview = model
  $('preview').hidden = !model
  if (model) {
    showFittings(model)
    scene.background = new T.Color(0x104344)
    scene.add(model)
    size()
    model.position.set(0, 0, 0)
    model.rotation.set(0, 0, 0)
    if (map) {
      camera.position.set(75, 295, 314)
      camera.lookAt(0, 0, 75)
    } else {
      camera.position.set(-3, 2.25, 3.45)
      camera.lookAt(0, 0.96, 0)
    }
    renderer.render(scene, camera)
  }
  document.querySelector('h1')!.textContent = name
  ui.replaceChildren()
  $('parts').textContent = profile.parts + ' Parts'
  window.scrollTo(0, 0)
}
const back = () => btn('Paddock', home)
function home() {
  display('The Paddock', fleet[profile.choice])
  info(names[profile.choice] + '  /  ' + specs[profile.choice] + '   ·   ' + profile.wins + ' wins')
  btn('Circuit Race', () => select('Arcade'), true, 'Clean racing')
  btn('Battle Race', () => select('Battle'), false, 'Six equipment positions')
  btn('Garage', garage)
  btn('Dash for Cash', cup)
  btn('Crew Championship', crew)
  btn('Practice & records', () => select('Practice'))
  const today = new Date().toDateString()
  if (profile.day !== today)
    btn('Claim +40 Parts and a 5 min tyre voucher', () => {
      profile.parts += 40
      w.stock[4]++
      profile.day = today
      save()
      home()
    })
}
function finishWork() {
  const job = w.job
  if (!job || !settle(w)) return false
  if (job.change) {
    const { family, option } = job.change,
      kart = profile.engineering.karts[job.kart]
    if (family === -1) profile.engineering.mounts.push(job.kart + '-' + option)
    else {
      kart.owned.push(family + '-' + option)
      kart.setup.parts[family] = option
    }
  }
  save()
  return true
}
function fittingTime() {
  const seconds = Math.ceil(Math.max(0, (w.job?.end ?? 0) - Date.now()) / 1000)
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((x) => String(x).padStart(2, '0'))
    .join(':')
}
setInterval(() => {
  const timer = document.getElementById('bayTimer')
  if (finishWork() && timer && !running) {
    garage()
    info('Fitting complete. Both karts are ready.')
  } else if (timer) timer.textContent = fittingTime()
}, 1000)
function garage() {
  finishWork()
  display('My workshop', fleet[profile.choice])
  const lv = driver(w)
  btn(
    'Driver level ' + lv,
    driverScreen,
    false,
    w.xp + ' XP' + (lv < 25 ? ' · ' + (threshold(lv + 1) - w.xp) + ' to next level' : '')
  )
  const grid = document.createElement('div')
  grid.className = 'grid'
  ui.append(grid)
  for (const i of w.active) {
    const busy = w.job?.kart === i
    const b = btn(
      names[i],
      () => {
        if (busy) return workshopBay()
        profile.choice = i
        save()
        garage()
      },
      i === profile.choice,
      busy ? 'Fitting · View bay' : 'Ready · ' + specs[i],
      grid
    )
    b.style.setProperty('--paint', '#' + paints[i].toString(16).padStart(6, '0'))
  }
  if (w.job) {
    btn('View workshop bay', workshopBay)
    timerLabel()
  }
  btn('Tech tree · ' + names[profile.choice], advanced, true)
  btn('Race ' + names[profile.choice], () => select('Arcade'))
  btn('Speed-up shops & inventory', () => shop())
  btn('Stock bodies', collection)
  if (profile.owned.some(Boolean)) btn('Legacy equipment', legacy)
  btn('Power-ups', () => {
    display('Power-ups')
    items.forEach((k, i) => info(k + ' · ' + descriptions[i]))
    btn('Garage', garage)
    back()
  })
  back()
}
function legacy() {
  display('Legacy equipment')
  upgrades.forEach((name, i) => {
    if (profile.owned[i])
      btn(
        profile.gear[i] ? standard[i] : name,
        () => {
          profile.gear[i] = !profile.gear[i]
          save()
          legacy()
        },
        false,
        'Free swap · Fitted ' + (profile.gear[i] ? name : standard[i])
      )
  })
  btn('Workshop', garage)
}
function collection() {
  display('Stock bodies')
  info(
    'Driver level ' +
      driver(w) +
      ' · Choose a replacement for ' +
      names[profile.choice] +
      '. Each kart keeps its setup.'
  )
  const grid = document.createElement('div')
  grid.className = 'grid'
  ui.append(grid)
  bodies.forEach((b, i) => {
    const tag = w.active.includes(i)
      ? profile.choice === i
        ? 'Active'
        : 'Second kart'
      : 'Lv ' + b.level
    const button = btn(
      b.name,
      () => bodyDetails(i),
      false,
      tag + ' · ' + b.role + ' · ' + b.speed + ' km/h · ' + b.hp + ' HP',
      grid
    )
    button.style.borderTop = '4px solid #' + paints[i].toString(16).padStart(6, '0')
  })
  btn('Compare all six', () => {
    display('Stock comparison')
    info('Speed in km/h · Handling, attack, defence and turbo are rated out of 100.')
    bodies.forEach((b, i) =>
      btn(
        b.name,
        () => bodyDetails(i),
        false,
        b.speed +
          ' km/h · ' +
          b.handling +
          ' handling · ' +
          b.attack +
          ' ATK · ' +
          b.defence +
          ' DEF · ' +
          b.hp +
          ' HP · ' +
          b.turbo +
          ' turbo'
      )
    )
    btn('Back', collection)
  })
  btn('Workshop', garage)
}
function bodyDetails(i: number) {
  const b = bodies[i],
    current = bodies[profile.choice]
  display(b.name, fleet[i])
  info('Level ' + b.level + ' · ' + b.role + ' · Compared with ' + current.name)
  const grid = document.createElement('div')
  grid.className = 'grid'
  ui.append(grid)
  for (const k of ['speed', 'handling', 'attack', 'defence', 'hp', 'turbo'] as const) {
    const item = document.createElement('div'),
      meter = document.createElement('progress'),
      delta = b[k] - current[k]
    item.className = 'hint'
    item.textContent =
      k.toUpperCase() +
      ' ' +
      b[k] +
      (k === 'speed' ? ' km/h' : '') +
      (delta ? ' (' + (delta > 0 ? '+' : '') + delta + ')' : '')
    meter.max = k === 'speed' ? 115 : k === 'hp' ? 160 : 100
    meter.value = b[k]
    item.append(meter)
    grid.append(item)
  }
  info(b.special + ' · Mount cooldowns: ' + mountBonus(b))
  info('Attack increases damage. Defence reduces incoming damage. Turbo raises boost speed.')
  if (!w.active.includes(i))
    btn(
      driver(w) < b.level
        ? 'Requires level ' + b.level
        : 'Replace ' + current.name + ' with ' + b.name,
      () => {
        if (driver(w) < b.level || w.job?.kart === profile.choice || w.active.includes(i)) return
        w.active[w.active.indexOf(profile.choice)] = i
        profile.choice = i
        save()
        garage()
      },
      true
    ).disabled = driver(w) < b.level
  btn('Next body', () => bodyDetails((i + 1) % bodies.length))
  btn('All bodies', collection)
}
function driverScreen() {
  display('Driver level ' + driver(w))
  info(
    w.xp +
      ' XP · Earn XP by finishing Circuit or Battle races. Improve your best time for bonus XP.'
  )
  for (const [i, name] of [
    'Starter karts',
    'Slicks and engines',
    'Front and rear mounts',
    'Roof scanner',
    'Shield dome',
    'Second front mount',
    'Second rear mount',
    'Second roof mount',
    'Full wet tyres',
    'Reflector',
    'Phantom Projector',
  ].entries()) {
    const level = [1, 2, 3, 4, 6, 7, 8, 10, 14, 15, 20][i]
    info('Lv ' + level + ' · ' + name + ' · ' + threshold(level) + ' XP')
  }
  btn('Workshop', garage)
}
function timerLabel() {
  const t = document.createElement('h2')
  t.id = 'bayTimer'
  t.textContent = fittingTime()
  ui.append(t)
}
function workshopBay() {
  finishWork()
  const job = w.job
  if (!job) return garage()
  display('Fitting in progress', fleet[job.kart])
  info(
    names[job.kart] +
      ' · ' +
      (job.change
        ? job.change.family < 0
          ? slots[Math.floor(job.change.option / 2)] + ' mount'
          : options[job.change.family][job.change.option]
        : tiers[job.tier] + ' ' + catalogue[job.index][0])
  )
  timerLabel()
  btn('Race ' + names[profile.choice], () => select('Arcade'), true)
  btn('Speed up fitting', () => speedBag())
  btn('Workshop', garage)
}
function shopScope(i: number) {
  return i === 5
    ? 'All fittings'
    : [
        ...families.filter((_, j) => branchesByFamily[j] === i),
        ...(i === 3 ? ['Mounts'] : []),
      ].join(' · ')
}
function shop(filter = -1) {
  finishWork()
  if (!w.job) filter = -1
  display(filter < 0 ? 'Speed-up shops' : 'Speed up fitting')
  if (w.job) timerLabel()
  technicians.forEach((name, i) => {
    if (filter >= 0 && i !== filter && i !== 5) return
    const owned = dur.map((m) => w.stock[stockId(i, m)]).reduce((total, num) => total + num, 0)
    btn(
      name + ' Shop',
      () => specialistShop(i, filter),
      i === filter,
      shopScope(i) + ' · ' + owned + ' owned'
    )
  })
  if (filter >= 0) btn('All shops', () => shop())
  btn('Workshop', garage)
}
function specialistShop(i: number, filter: number) {
  finishWork()
  display(technicians[i] + ' Shop')
  info(shopScope(i))
  if (w.job) timerLabel()
  if (driver(w) < 3) info('Buy speed-ups at driver level 3. Use earned vouchers at any level.')
  ;[...durations, 1, 15, 180, 480].forEach((mins, j) => {
    const id = stockId(i, mins),
      cost = j < 4 ? price(i, j) : (i === 5 ? [6, 55, 390, 830] : [4, 35, 260, 560])[j - 4],
      count = w.stock[id]
    const duration = mins === 60 ? '1 hour' : mins === 240 ? '4 hours' : mins + ' min'
    const purchase = btn(
      duration + ' · ' + cost + ' Parts',
      () => {
        display('Buy speed-up')
        info(technicians[i] + ' Shop · ' + duration + ' · ' + cost + ' Parts')
        info('Balance after purchase · ' + (profile.parts - cost) + ' Parts')
        btn(
          'Buy voucher',
          () => {
            if (driver(w) < 3 || profile.parts < cost) return
            profile.parts -= cost
            w.stock[id]++
            save()
            specialistShop(i, filter)
          },
          true
        )
        btn('Cancel', () => specialistShop(i, filter))
      },
      false,
      count +
        ' owned' +
        (profile.parts < cost ? ' · Need ' + (cost - profile.parts) + ' more Parts' : '')
    )
    purchase.disabled = driver(w) < 3 || profile.parts < cost
    if (count && w.job) {
      const compatible = i === 5 || Math.floor(w.job.index / 3) === i
      btn(compatible ? 'Use ' + duration : 'Incompatible', () => confirmSpeed(id), true).disabled =
        !compatible
    }
  })
  btn('Back to shops', () => shop(filter))
  btn('Workshop', garage)
}
function confirmSpeed(id: number) {
  speedBag(w.stock.map((_, i) => Number(i === id)))
}
function crew() {
  display('Crew Championship', fleet[profile.choice])
  info('Apex Syndicate · Local crew challenge')
  if (!profile.crew)
    btn(
      'Join Apex Syndicate',
      () => {
        profile.crew = true
        save()
        crew()
      },
      true
    )
  else {
    info(
      Math.min(20, profile.finishes) +
        ' / 20 race finishes · ' +
        (profile.finishes >= 20
          ? 'Jade Grid team stripe unlocked'
          : 'Unlock the Jade Grid team stripe')
    )
    btn('Race for crew', () => select('Arcade'), true)
  }
  back()
}
function select(m: string) {
  mode = m
  display('Choose a circuit')
  tracks.forEach((n, i) =>
    btn(
      n,
      () => brief(i),
      i === selected,
      profile.best[m + i]
        ? time(profile.best[m + i])
        : ['Harbour sweep', 'Industrial bends', 'Loose salt', 'Linked hairpins'][i]
    )
  )
  back()
}
function cup() {
  mode = 'Cup'
  selected = Math.floor((Date.now() - 345600000) / 604800000) % 4
  display('Dash for Cash', circuit(selected), true)
  info(tracks[selected] + ' · Free weekly time trial. Standard kart, no pickups.')
  info(
    'Illustrative prize · $150 voucher. Local best: ' +
      (profile.best[mode + selected] ? time(profile.best[mode + selected]) : '—')
  )
  btn('Start time trial', start, true)
  back()
}
function brief(i: number) {
  selected = i
  display(tracks[i], circuit(i), true)
  if (mode !== 'Cup') info('Tap Turbo or press T at 100%. Drifting refills it faster.')
  if (battle()) info('At zero HP you stop for a two-second repair. HP resets each race.')
  info(competitive() ? '2 laps · 5 rivals · Collect glowing pickups' : 'Solo · One flying circuit')
  info(
    'Auto-accelerate. Steer with arrows or A/D. Hold Drift or Space through bends, then release to boost. Tap your pickup or E to use it.'
  )
  if (i === 3) info('Rain on the hairpins · Wet compounds improve grip')
  if (mode === 'Battle') {
    info('Press 1, 2 or 3 for front, roof or rear. Each pair alternates as it recharges.')
    btn('Check equipment', mounts)
    if (!limits(garageData().setup).ok) {
      info('Reduce weight or energy before racing.')
      return
    }
  }
  btn('Start race', start, true)
  btn('Choose a circuit', () => select(mode))
  back()
}
const world = new T.Group()
let pts: T.Vector3[] = [],
  step = 1,
  elapsed = 0,
  limit = 960,
  held = -1,
  boost = 0,
  shield = false,
  grip = 0,
  charge = 0,
  slip = 0
const lanes = [-4, 0, 4]
let turboCharge = 100
function useTurbo() {
  if (
    !running ||
    paused ||
    mode === 'Cup' ||
    elapsed < 0 ||
    turboCharge < 100 ||
    racers[0].repair > 0
  )
    return
  turboCharge = 0
  boost = Math.max(boost, 2)
}
$('turbo').onclick = useTurbo
function hit(target: ReturnType<typeof racer>, source: ReturnType<typeof racer>, power: number) {
  if (!battle() || target.repair > 0) return
  target.hp = Math.max(0, target.hp - damage(source.body, target.body, power))
  if (target.hp === 0) {
    target.repair = 2
    target.velocity = 0
  }
}
function racer(i: number) {
  const body = bodies[(i + (mode === 'Cup' ? 0 : profile.choice)) % 6]
  return {
    body,
    hp: body.hp,
    repair: 0,
    mesh: fleet[(i + (mode === 'Cup' ? 0 : profile.choice)) % 6],
    pos: -(i % 2 ? 4 : 0) - Math.floor(i / 2) * 4,
    lane: lanes[i % 3],
    velocity: 0,
    lift: 0,
    slow: 0,
    cool: 0,
  }
}
let racers: ReturnType<typeof racer>[] = []
const orbGeometry = new T.OctahedronGeometry(1.1)
const orbs = items.map(
  (_, i) =>
    new T.Mesh(
      orbGeometry,
      new T.MeshBasicMaterial({
        color: [0xff9d22, 0x51caff, 0x66ff60, 0xdb55ff, 0x23fff0, 0x232038][i],
      })
    )
)
const oil = new T.Mesh(
  new T.CylinderGeometry(1.6, 1.6, 0.08, 20),
  new T.MeshBasicMaterial({ color: 0x18132b })
)
const wrap = (s: number) => ((s % 480) + 480) % 480
function locate(obj: T.Object3D, s: number, x: number, y = 0) {
  const a = Math.floor(wrap(s)),
    b = (a + 1) % 480,
    d = pts[b].clone().sub(pts[a]).normalize()
  obj.position.copy(pts[a]).lerp(pts[b], wrap(s) - a)
  obj.position.x += d.z * x
  obj.position.z -= d.x * x
  obj.position.y = y + 0.1
  obj.rotation.y = Math.atan2(d.x, d.z)
}
const lineStripe = new T.Mesh(
  new T.BoxGeometry(1.6, 0.15, 0.2),
  new T.MeshBasicMaterial({ color: 0xbaff38 })
)
let perks: number[] = [],
  reserve = -1,
  recharge = 0
function start() {
  finishWork()
  if (mode !== 'Cup' && w.job?.kart === profile.choice) return workshopBay()
  if (battle() && !limits(garageData().setup).ok) return mounts()
  turboCharge = 100
  resetRaceKit()
  perks = w.progress[profile.choice].map((t) => (mode === 'Cup' ? 0 : gains[t]))
  reserve = -1
  recharge = 0

  if (preview) scene.remove(preview)
  preview = null
  world.clear()
  scene.add(world)
  track = circuit(selected)
  world.add(track)
  scene.background = new T.Color(0xa8e9eb)
  pts = path(selected)
  step = pts.reduce((s, p, i) => s + p.distanceTo(pts[(i + 1) % 480]), 0) / 480
  limit = competitive() ? 960 : 480
  elapsed = -3
  held = -1
  boost = grip = slip = charge = 0
  shield = false
  racers = Array.from({ length: competitive() ? 6 : 1 }, (_, i) => racer(i))
  lineStripe.removeFromParent()
  if ((profile.finishes >= 20 || elite(w)) && mode !== 'Cup') {
    racers[0].mesh.add(lineStripe)
    lineStripe.position.set(0, 0.82, -1)
  }
  racers.forEach((r, i) => {
    showFittings(r.mesh, mode === 'Cup' || i !== 0, battle())
    r.pos = competitive() ? -4 * Math.floor(((i + 1) % 6) / 2) : 0
    r.lane = competitive() ? ((i + 1) % 2 ? 2 : -2) : 0
    world.add(r.mesh)
    locate(r.mesh, r.pos, r.lane)
  })
  if (mode !== 'Cup')
    orbs.forEach((m, i) => {
      if (!battle() && (i === 3 || i === 5)) return
      world.add(m)
      m.visible = true
      locate(m, 40 + i * 80, lanes[i % 3], 1.5)
    })
  oil.visible = false
  world.add(oil)
  input.clear()
  document.body.append(canvas)
  document.body.classList.add('driving')
  size()
  paused = false
  running = true
  view()
}
function use() {
  if (!running || paused || held < 0) return
  const me = racers[0]
  if (held === 0) boost = 2
  if (held === 1) shield = true
  if (held === 2) grip = 4
  if (held === 3)
    for (const r of racers.slice(1))
      if (r.mesh.position.distanceTo(me.mesh.position) < 18 * (1 + perks[10])) {
        r.lane = T.MathUtils.clamp(r.lane + (r.lane < me.lane ? -3 : 3), -6, 6)
        hit(r, me, 14)
        r.slow = 1
      }
  if (held === 4) slip = 6
  if (held === 5) {
    oilDuration = 1.6
    oil.visible = true
    locate(oil, me.pos - 2, me.lane, 0.08)
  }
  held = reserve
  reserve = -1
}
function finish() {
  running = false
  scene.remove(world)
  world.clear()
  const pos = 1 + racers.slice(1).filter((r) => r.pos >= limit).length
  const award = competitive() ? Math.max(20, 90 - pos * 10) : 0
  const bonus = elapsed < (profile.best[mode + selected] ?? 0) ? 20 : 0
  const xp = award ? [0, 120, 90, 80, 70, 60, 50][pos] + bonus : 0
  w.xp += xp
  if (award && pos === 1) w.stock[4 * (selected % 4)]++
  const crewGift = !!award && profile.crew && (profile.finishes + 1) % 20 === 0
  if (crewGift) {
    w.stock[1]++
    w.xp += 40
  }
  profile.parts += award
  if (competitive()) {
    if (profile.crew) profile.finishes++
    if (pos === 1) profile.wins++
  }
  const id = mode + selected
  profile.best[id] = Math.min(profile.best[id] ?? Infinity, elapsed)
  save()
  display(competitive() ? 'Finish · ' + pos + ' / 6' : 'Lap complete', racers[0].mesh)
  info(tracks[selected] + ' · ' + time(elapsed) + ' · Personal best ' + time(profile.best[id]))
  if (award) {
    info(
      '+' + award + ' Parts · +' + (xp + (crewGift ? 40 : 0)) + ' XP · Driver level ' + driver(w)
    )
    if (pos === 1) info('Won a 5 min ' + technicians[selected] + ' voucher')
    if (crewGift) info('Crew reward · 30 min Engine technician')
    if (w.job) btn('Check fitting', workshopBay)
  }
  if (mode === 'Cup') {
    info('Sample standings · Local time trial')
    const target = [25, 30, 32, 38][selected]
    const standings = [
      { name: 'Maya', lap: target },
      { name: 'Lee', lap: target + 2.75 },
      { name: 'You', lap: profile.best[id] },
    ]
    standings
      .sort((a, b) => a.lap - b.lap)
      .forEach((r, i) => info(i + 1 + '   ' + r.name + '   ' + time(r.lap)))
  }
  btn('Race again', start, true)
  btn('Garage', garage)
  back()
}
function tick(dt: number) {
  elapsed += dt
  if (elapsed < 0) return
  const me = racers[0],
    gear = profile.gear.map((x) => x && mode !== 'Cup'),
    car = mode === 'Cup' ? 0 : profile.choice
  const turn = Number(input.has('right')) - Number(input.has('left'))
  const dir = (j: number) =>
    pts[Math.floor(wrap(me.pos + j))]
      .clone()
      .sub(pts[Math.floor(wrap(me.pos + j - 4))])
      .normalize()
  const curve = dir(1).cross(dir(6)).y
  const drifting = input.has('brake')
  turboCharge = Math.min(100, turboCharge + dt * (drifting && turn ? 13 : 6))
  const loose = selected === 2 && wrap(me.pos) > 120 && wrap(me.pos) < 220 && Math.abs(me.lane) > 4
  const baseGrip = grip > 0 ? 1.4 : loose ? (gear[0] ? 1 : 0.55) : gear[0] ? 0.92 : 1
  const tune = handling(dt, loose, drifting)
  const traction = tune.turn * baseGrip * (1 + (loose ? perks[3] : perks[6]))
  if (drifting && turn && me.velocity > 10)
    charge = Math.min(1, charge + dt * tune.drift * (car === 5 ? 2 : 1.3) * (gear[3] ? 0.8 : 1))
  if (!drifting) {
    if (charge > 0.4)
      boost = Math.max(
        boost,
        charge * (1 + perks[12] + (activeParts[9] === 1 ? 0.4 : 0)) * (gear[3] ? 1.9 : 1.25)
      )
    charge = 0
  }
  const force =
    -curve * me.velocity * (1 - perks[4]) * (1 - perks[7]) * (gear[2] || car === 2 ? 0.5 : 0.76)
  me.lane +=
    dt *
    (force -
      turn *
        (1 + perks[5]) *
        (10 + (me.body.handling - 78) / 10) *
        traction *
        (drifting ? 1.25 : 1) *
        (gear[2] ? 0.91 : 1))
  me.cool -= dt
  if (Math.abs(me.lane) > 7) {
    me.lane = Math.sign(me.lane) * 6
    if (me.cool <= 0) {
      if (shield) {
        shield = false
        me.velocity *= 1 + perks[11]
      } else me.velocity *= 0.78 + 0.22 * (perks[9] + tune.impact)
      me.cool = 0.9
    }
  }
  const drafting =
    slip > 0 &&
    racers.some((r) => r.pos > me.pos && r.pos - me.pos < 22 && Math.abs(r.lane - me.lane) < 3)
  const max =
    (tune.speed +
      (mode === 'Cup' ? 28 : me.body.speed / 3.6) * (1 + perks[2]) +
      (gear[1] ? 2 : 0)) *
      (drifting ? (activeParts[4] === 1 ? 0.86 : 0.79) : 1) *
      (loose ? traction : 1) +
    (boost > 0 ? (activeParts[9] === 0 ? 15 : 11) + (me.body.turbo - 75) * 0.1 : 0) +
    (drafting ? 7 : 0)
  me.velocity += Math.min(
    max - me.velocity,
    dt *
      (1 + perks[0] + tune.launch) *
      (1 + (me.velocity < 10 ? perks[8] : perks[1])) *
      (car === 1 ? 16 : 12) *
      (gear[1] ? 0.8 : 1)
  )
  for (const [i, r] of racers.entries()) {
    if (i) {
      r.lane += dt * (lanes[i % 3] + Math.sin(r.pos * 0.052 + i) * 1.25 - r.lane)
      r.velocity = Math.min(
        r.velocity + dt * 11,
        (22.5 + i * 0.89 + Math.sin(i + elapsed * 0.45)) * (r.slow > 0 ? 0.55 : 1)
      )
      r.slow -= dt
      r.cool -= dt
      if (oil.visible && oil.position.distanceTo(r.mesh.position) < 2.3) {
        hit(r, me, 18)
        r.slow = oilDuration
        oil.visible = false
      }
      if (Math.abs(me.pos - r.pos) < 1.65 && Math.abs(me.lane - r.lane) < 1.8 && r.cool <= 0) {
        if (shield) {
          shield = false
          me.velocity *= 1 + perks[11]
        } else me.velocity *= 0.86 + 0.14 * (perks[9] + tune.impact)
        r.lane += me.lane > r.lane ? -1.6 : 1.6
        r.cool = 1
      }
    }
    if (r.repair > 0) {
      r.velocity = 0
      r.repair = Math.max(0, r.repair - dt)
      if (!r.repair) r.hp = r.body.hp
    }
    r.pos += (r.velocity * dt) / step
    r.lift = Math.max(0, r.lift - dt)
    locate(r.mesh, r.pos, r.lane, Math.min(1.3, r.lift * 4))
    for (const m of r.mesh.children) if (m.name === 'wheel') m.rotation.x += (dt * r.velocity) / 0.4
  }
  recharge -= dt
  for (const [i, m] of orbs.entries()) {
    if (mode === 'Cup') break
    if (!battle() && (i === 3 || i === 5)) continue
    m.rotation.y += dt * 3
    if (!m.visible && m.position.distanceTo(me.mesh.position) > 10) m.visible = true
    if (
      (held < 0 || (perks[14] > 0 && reserve < 0 && recharge <= 0)) &&
      m.visible &&
      m.position.distanceTo(me.mesh.position) < 3 * (1 + perks[13] + (droneUntil > elapsed ? 1 : 0))
    ) {
      if (held < 0) held = i
      else {
        reserve = i
        recharge = 10 * (1 - perks[14])
      }
      m.visible = false
    }
  }
  boost -= dt
  grip -= dt
  slip -= dt
  if (me.pos >= limit) finish()
}
function view() {
  const me = racers[0],
    v = me.mesh.position
  const direction = pts[Math.floor(wrap(me.pos + 8))]
    .clone()
    .sub(pts[Math.floor(wrap(me.pos - 3))])
    .normalize()
  camera.position.copy(v).addScaledVector(direction, -13)
  camera.position.y = 14
  camera.lookAt(v.clone().addScaledVector(direction, 5))
  const rank = 1 + racers.filter((r) => r.pos > me.pos).length
  $('stats').textContent =
    (competitive() ? rank + '/6   ·   Lap ' + (me.pos >= 480 ? 2 : 1) + '/2   ·   ' : '') +
    time(Math.max(0, elapsed)) +
    '   ·   ' +
    Math.round(me.velocity * 3.6) +
    ' km/h'
  $('turbo').hidden = mode === 'Cup'
  $('turbo').textContent = 'Turbo ' + Math.floor(turboCharge) + '%'
  ;($('turbo') as HTMLButtonElement).disabled = turboCharge < 100 || elapsed < 0 || me.repair > 0
  $('hp').hidden = !battle()
  $('hp').textContent =
    me.repair > 0 ? 'Repair ' + me.repair.toFixed(1) + 's' : me.hp + ' / ' + me.body.hp + ' HP'
  $('pickup').hidden = mode === 'Cup'
  $('pickup').textContent =
    held < 0 ? 'Empty' : items[held] + (reserve >= 0 ? ' + ' + items[reserve] : '')
  $('signal').textContent = paused
    ? 'Paused'
    : elapsed < 0
      ? String(Math.ceil(-elapsed))
      : elapsed < 0.6
        ? 'GO!'
        : boost > 0
          ? 'Boost!'
          : charge > 0.4
            ? 'Release drift'
            : shield
              ? 'Shield'
              : grip > 0
                ? 'Grip'
                : slip > 0
                  ? 'Draft'
                  : ''
  if (battle()) updateDevices()
  $('pause').textContent = paused ? 'Resume' : 'Ⅱ'
  const ctx = ($('map') as HTMLCanvasElement).getContext('2d')!
  ctx.clearRect(0, 0, 220, 170)
  ctx.beginPath()
  pts.forEach((q) => ctx.lineTo(105 + q.x * 0.61, 34 + q.z * 0.61))
  ctx.closePath()
  ctx.strokeStyle = '#c2ddd1'
  ctx.lineWidth = 6
  ctx.stroke()
  for (const r of racers.slice().reverse()) {
    ctx.fillStyle = r === me ? '#dafa63' : '#f6752a'
    ctx.beginPath()
    ctx.arc(105 + r.mesh.position.x * 0.61, 34 + r.mesh.position.z * 0.61, r === me ? 7 : 4, 0, 7)
    ctx.fill()
  }
}
for (const id of ['left', 'right', 'brake']) {
  const b = $(id)
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    input.add(id)
  }
  b.onlostpointercapture = () => input.delete(id)
}
const pauseMenu = document.createElement('div')
pauseMenu.style.cssText =
  'position:absolute;top:42%;left:50%;display:none;transform:translateX(-50%);width:230px;gap:8px'
$('hud').append(pauseMenu)
function exitRace(retry: boolean) {
  running = false
  paused = false
  input.clear()
  pauseMenu.style.display = 'none'
  scene.remove(world)
  world.clear()
  if (retry) start()
  else home()
}
btn('Restart', () => exitRace(true), false, '', pauseMenu)
btn('Paddock', () => exitRace(false), false, '', pauseMenu)
function pause() {
  if (running) {
    paused = !paused
    input.clear()
    pauseMenu.style.display = paused ? 'grid' : 'none'
    view()
  }
}
$('pause').onclick = pause
$('pickup').onclick = use
const keys: Record<string, string> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyA: 'left',
  KeyD: 'right',
  Space: 'brake',
}
window.onkeydown = (e) => {
  if (!running) return
  if (keys[e.code]) {
    input.add(keys[e.code])
    e.preventDefault()
  }
  if (!e.repeat && /^Digit[123]$/.test(e.code)) fire(Number(e.code.slice(-1)) - 1)
  if (!e.repeat && e.code === 'KeyT') useTurbo()
  if (!e.repeat && e.code === 'KeyE') use()
  if (!e.repeat && e.code === 'Escape') pause()
}
window.onkeyup = (e) => input.delete(keys[e.code])
window.onblur = () => {
  if (running && !paused) pause()
}
let last = 0,
  remaining = 0
function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (running && !paused) {
    remaining += dt
    while (remaining >= 1 / 60 && running) {
      tick(1 / 60)
      remaining -= 1 / 60
    }
    if (running) view()
  }
  if (!running && preview && fleet.includes(preview)) preview.rotation.y += dt * 0.32
  if (running || preview) renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
const battle = () => mode === 'Battle'
let oilDuration = 1.6
let nextAttack = 8,
  reflectUntil = 0,
  scanUntil = 0,
  droneUntil = 0,
  wear = 0,
  heat = 0
let activeParts: number[] = []
const ready = [0, 0, 0],
  nextSide = [0, 0, 0]
function nextSlot(group: number) {
  const i = group * 2 + nextSide[group]
  return garageData().setup.mounts[i] >= 0 ? i : i ^ 1
}
function resetRaceKit() {
  activeParts = garageData().setup.parts.map((id) => (mode === 'Cup' ? -1 : id))
  nextAttack = 8
  reflectUntil = scanUntil = droneUntil = wear = heat = 0
  ready.fill(0)
  nextSide.fill(0)
  $('devices').replaceChildren()
  if (!battle()) return
  slots.forEach((_, g) => {
    const b = document.createElement('button')
    b.onclick = () => fire(g)
    $('devices').append(b)
  })
}
function updateDevices() {
  const { mounts } = garageData().setup
  slots.forEach((name, g) => {
    const i = nextSlot(g),
      id = mounts[i],
      b = $('devices').children[g] as HTMLButtonElement
    b.disabled = elapsed < ready[g] || id < 0
    b.textContent =
      name +
      (id < 0
        ? ' · Empty'
        : (i % 2 ? ' R' : ' L') +
          ' · ' +
          (b.disabled ? Math.ceil(ready[g] - elapsed) + 's' : weapons[g][id]))
  })
  if (paused || elapsed < 0) return
  if (nextAttack - elapsed < (scanUntil > elapsed ? 4 : 1.5))
    $('signal').textContent =
      reflectUntil > elapsed ? 'Reflecting' : shield ? 'Shield ready' : 'Pulse incoming'
}
function fire(g: number) {
  if (!battle() || !running || paused || racers[0].repair > 0 || elapsed < ready[g]) return
  const i = nextSlot(g),
    { mounts, mods } = garageData().setup,
    id = mounts[i]
  if (id < 0) return
  const range = mods[i] === 1 ? 50 : 32,
    d = mods[i] === 2 ? 1.5 : 1,
    me = racers[0]
  const rivals = racers.slice(1).filter((r) => Math.abs(r.pos - me.pos) * step < range)
  const target = rivals
    .filter((r) => (g === 0 ? r.pos >= me.pos : r.pos <= me.pos))
    .sort((a, b) => Math.abs(a.pos - me.pos) - Math.abs(b.pos - me.pos))[0]
  if (g === 1) {
    switch (id) {
      case 0:
        scanUntil = elapsed + 12 * d
        break
      case 1:
        shield = true
        break
      case 2:
        droneUntil = elapsed + 6 * d
        break
      case 3:
        nextAttack += 3 * d
        break
      case 4:
        wear = heat = 0
        me.hp = Math.min(me.body.hp, me.hp + 30)
        break
      case 5:
        for (const r of rivals) {
          hit(r, me, 10 * d)
          r.slow = 1.6 * d
        }
        break
      case 6:
        nextAttack += 8 * d
        for (const r of rivals) r.lane = -r.lane
        break
    }
  } else if (g === 2 && id === 6) reflectUntil = elapsed + 4 * d
  else if (g === 2 && id === 0) {
    oilDuration = 1.6 * d
    oil.visible = true
    locate(oil, me.pos - 2, me.lane, 0.08)
  } else {
    if (!target) {
      $('signal').textContent = 'Out of range'
      return
    }
    if (g === 0 && id === 4) {
      slip = 6 * d
      boost = 1.2 * d
    } else {
      hit(target, me, (14 + id) * d)
      target.slow = (g === 0 ? [1.8, 1, 0.5, 2, 0, 1.4, 2.4] : [0, 1.2, 2.3, 0.6, 1.5, 1])[id] * d
      if ((g === 0 ? [1, 2, 3] : [1, 3, 4]).includes(id)) target.lane = target.lane > 0 ? -5 : 5
      if (id === 5) target.velocity *= 0.25
      if (g === 0 && id === 6) target.lift = 1.2 * d
    }
  }
  ready[g] = elapsed + (5 + id * 0.65) * (1 - me.body.bonus[g] / 100) * (mods[i] === 0 ? 0.75 : 1)
  nextSide[g] = 1 - (i % 2)
}
function handling(dt: number, loose: boolean, drifting: boolean) {
  const [tyre, engine, gearbox, susp, brakes, chassis, front, rear, cooling, cell, armour] =
    activeParts
  const rain = selected === 3 && mode !== 'Cup',
    sand = selected === 2
  const me = racers[0]
  if (battle() && elapsed >= nextAttack) {
    nextAttack += 8
    const attacker = racers[1 + (Math.floor(elapsed / 8) % 5)]
    if (reflectUntil >= elapsed) {
      hit(attacker, me, 22)
      attacker.slow = 2
    } else if (shield) shield = false
    else {
      hit(me, attacker, armour === 2 ? 12 : 21)
      me.velocity *= armour === 2 ? 0.94 : 0.62
    }
  }
  wear = Math.min(
    1,
    wear +
      dt *
        (drifting ? 2 : 1) *
        (tyre === 0 || (!rain && tyre === 6) ? 0.035 : tyre === 2 ? 0.003 : 0.009) *
        (chassis === 1 ? 0.6 : 1)
  )
  heat = Math.max(
    0,
    Math.min(
      1,
      heat +
        dt *
          (([0, 2, 4, 5, 7].includes(engine) ? 0.037 : 0.009) -
            (cooling === 2 ? 0.04 : cooling === 1 ? 0.022 : 0) -
            (drifting ? 0.04 : 0))
    )
  )
  const grip =
    (rain ? 0.85 : 1) +
    ([
      rain ? -0.08 : 0.18 - 0.26 * wear,
      0.09,
      elapsed > 10 ? 0.11 : -0.04,
      loose ? 0.55 : 0.01,
      sand ? 0.22 : 0,
      rain ? 0.18 : -0.03,
      rain ? 0.32 : -0.08,
      -0.1,
      0,
    ][tyre] || 0)
  const turn =
    grip +
    ([loose ? 0.22 : 0.03, 0.09, 0.06, loose ? 0.5 : 0][susp] || 0) +
    (chassis === 3 ? 0.08 : 0) +
    (front === 1 ? 0.09 : front === 2 ? 0.05 : 0) +
    (rear === 1 ? 0.09 : rear === 2 ? 0.06 : 0) +
    (drifting && brakes >= 0 ? 0.04 : 0)
  const speed =
    ([1, 1, 3, 4, 1, 3, 1, 2.5][engine] || 0) * (1 - 0.55 * heat) +
    (gearbox === 1 ? 2 : gearbox === 3 ? 1 : 0) +
    (front === 0 ? 1.2 : 0) +
    (rear === 0 ? 1.4 : 0) -
    ([3, 4, 8].includes(tyre) ? 0.8 : 0) +
    (brakes === 2 ? 0.5 : 0)
  const launch =
    ([0.25, 0.16, 0.05, -0.13, 0.32, 0, 0.09, 0.18][engine] || 0) * (1 - heat) +
    ([0.18, -0.08, 0.12, 0.09][gearbox] || 0) +
    (cooling === 0 ? 0.06 : 0) +
    (chassis === 0 ? 0.12 : 0) +
    (armour === 0 ? 0.05 : 0)
  return {
    speed,
    launch,
    turn,
    drift:
      1 +
      (tyre === 7 ? 0.5 : 0) +
      (engine === 6 || brakes === 3 ? 0.25 : 0) +
      (cell === 2 ? 0.25 : 0),
    impact: tyre === 8 || armour === 1 || chassis === 2 ? 0.45 : 0,
  }
}

home()
requestAnimationFrame(frame)

function competitive() {
  return mode === 'Arcade' || mode === 'Battle'
}
function garageData() {
  return profile.engineering.karts[profile.choice]
}
function advanced() {
  finishWork()
  const { setup } = garageData()
  display('Pit lane', fleet[profile.choice])
  info(names[profile.choice] + ' · Driver level ' + driver(w))
  btn(
    'Stock bodies',
    collection,
    false,
    bodies[profile.choice].special + ' · ' + mountBonus(bodies[profile.choice])
  )
  btn('Six equipment positions', mounts, true)
  btn('Saved setups', presets)
  btn('Speed-up shops', () => shop())
  const grid = document.createElement('div')
  grid.className = 'grid'
  ui.append(grid)
  families.forEach((name, i) =>
    btn(name, () => family(i), false, options[i][setup.parts[i]] ?? 'Factory setup', grid)
  )
  btn('Workshop', garage)
}
function family(i: number) {
  const data = garageData()
  display(families[i])
  if (i === 0) info('Road · Loose surface · Wet weather · Drift and protection')
  if (i === 1) info('Combustion · Electric · Hybrid')
  btn('Factory setup', () => {
    data.setup.parts[i] = -1
    save()
    advanced()
  })
  const paths =
    i === 0
      ? [
          [0, 1, 2],
          [3, 4],
          [5, 6],
          [7, 8],
        ]
      : i === 1
        ? [
            [0, 2],
            [1, 3],
            [4, 5],
            [6, 7],
          ]
        : [options[i].map((_, j) => j)]
  const tree = document.createElement('div')
  if (i < 2) tree.className = 'paths'
  ui.append(tree)
  paths.forEach((path, index) => {
    const lane = document.createElement('div')
    tree.append(lane)
    if (i < 2) {
      const title = document.createElement('strong')
      title.textContent = (
        i === 0
          ? ['Road', 'Loose', 'Wet', 'Specialist']
          : ['Two-stroke', 'Four-stroke', 'Electric', 'Hybrid']
      )[index]
      lane.append(title)
    }
    path.forEach((j) => {
      const name = options[i][j]
      const id = i + '-' + j,
        owned = data.owned.includes(id),
        cost = owned ? 0 : fee(i, j),
        level = 2 + 2 * j
      const requirement = i === 1 && [2, 3].includes(j) ? j - 2 : -1
      const locked =
        requirement >= 0 &&
        !profile.engineering.karts.some((k) => k.owned.includes(i + '-' + requirement))
      const issue = owned
        ? 'Fit now'
        : locked
          ? 'Requires ' + options[i][requirement]
          : driver(w) < level
            ? 'Level ' + level
            : w.job
              ? 'Bay occupied'
              : cost > profile.parts
                ? 'Need ' + (cost - profile.parts) + ' more Parts'
                : cost + ' Parts · ' + installMinutes(j) + ' min'
      btn(
        name,
        () => {
          if (owned) {
            data.setup.parts[i] = j
            save()
            advanced()
          } else
            confirmJob(name, cost, installMinutes(j), { family: i, option: j }, branchesByFamily[i])
        },
        data.setup.parts[i] === j,
        benefit[i][j] + ' · ' + issue,
        lane
      ).disabled = !owned && (locked || driver(w) < level || !!w.job || cost > profile.parts)
    })
  })
  btn('Back', advanced)
}
function installMinutes(j: number) {
  return [5, 15, 30, 60, 90, 120, 180, 240, 240][j]
}
function confirmJob(
  name: string,
  cost: number,
  mins: number,
  change: { family: number; option: number },
  branch: number
) {
  display('Confirm fitting', fleet[profile.choice])
  info(name + ' · ' + cost + ' Parts · ' + mins + ' min')
  info(
    'Balance after fitting: ' +
      (profile.parts - cost) +
      ' Parts. Switch to your second kart while the bay is busy.'
  )
  btn(
    'Start fitting',
    () => {
      if (w.job || profile.parts < cost) return garage()
      profile.parts -= cost
      w.job = {
        index: branch * 3,
        kart: profile.choice,
        end: Date.now() + mins * 60000,
        tier: 0,
        change,
      }
      profile.choice = w.active.find((x) => x !== profile.choice)!
      save()
      workshopBay()
    },
    true
  )
  btn('Cancel', advanced)
}
function presets() {
  const data = garageData()
  display('Saved setups')
  for (const name of setupNames) {
    const saved = data.saved[name]
    btn(
      'Save ' + name,
      () => {
        data.saved[name] = structuredClone(data.setup)
        save()
        presets()
      },
      false,
      saved ? 'Replace saved setup' : 'Save current configuration'
    )
    if (saved)
      btn(
        'Use ' + name,
        () => {
          data.setup = structuredClone(saved)
          save()
          advanced()
        },
        true
      )
  }
  btn('Back', advanced)
}
function mounts() {
  const { setup } = garageData(),
    { weight, energy, ok } = limits(setup)
  display('Kart equipment', fleet[profile.choice])
  info(weight + '/60 kg  ·  ' + energy + '/90 energy')
  const grid = document.createElement('div')
  grid.className = 'grid'
  ui.append(grid)
  info('Mount cooldowns · ' + mountBonus(bodies[profile.choice]))
  setup.mounts.forEach((id, i) => {
    const name = slots[Math.floor(i / 2)] + (i % 2 ? ' right' : ' left')
    const fitted = profile.engineering.mounts.includes(profile.choice + '-' + i)
    const gate = unlockMount[i]
    const title = fitted ? 'Choose equipment' : 'Fit mount · 90 Parts · 5 min'
    btn(
      name,
      () => (fitted ? weaponShop(i) : confirmJob(name, 90, 5, { family: -1, option: i }, 3)),
      false,
      driver(w) < gate
        ? 'Level ' + gate
        : !fitted && w.job
          ? 'Bay occupied'
          : id < 0
            ? title
            : weapons[Math.floor(i / 2)][id] + ' · ' + tuning[setup.mods[i]],
      grid
    ).disabled = driver(w) < gate || (!fitted && (!!w.job || profile.parts < 90))
  })
  btn(
    'Battle Race',
    () => select('Battle'),
    true,
    ok ? 'Use 1, 2, 3 to fire' : 'Reduce weight or energy'
  ).disabled = !ok
  btn('Saved setups', presets)
  btn('Back', advanced)
}
function weaponShop(slot: number) {
  const group = Math.floor(slot / 2),
    data = garageData(),
    e = profile.engineering
  display(slots[group] + ' ' + (slot % 2 ? 'right' : 'left'))
  btn('Clear mount', () => {
    data.setup.mounts[slot] = -1
    save()
    mounts()
  })
  weapons[group].forEach((name, i) => {
    const key = group + '-' + i,
      owned = e.weapons.includes(key),
      cost = owned ? 0 : weaponCost[group][i],
      lv = locks[group][i]
    btn(
      name,
      () => {
        display(name)
        info(effects[group][i] + ' · ' + (owned ? 'Owned' : cost + ' Parts'))
        const current = limits(data.setup),
          next = [...data.setup.mounts]
        next[slot] = i
        const proposed = limits({ ...data.setup, mounts: next })
        info((weapons[group][data.setup.mounts[slot]] ?? 'Empty') + ' → ' + name)
        info(
          'Weight ' +
            current.weight +
            ' → ' +
            proposed.weight +
            '/60 kg · Energy ' +
            current.energy +
            ' → ' +
            proposed.energy +
            '/90'
        )
        if (!proposed.ok) info('Over budget. Clear another mount before entering Battle.')
        info(
          'Choose tuning to ' +
            (owned ? 'fit for free' : 'buy and fit') +
            ' · ' +
            (profile.parts - cost) +
            ' Parts remaining'
        )
        tuning.forEach((t, m) => {
          if (
            m === 1 &&
            ((group === 1 && ![5, 6].includes(i)) || (group === 2 && [0, 6].includes(i)))
          )
            return
          if (m === 2 && group === 1 && [1, 4].includes(i)) return
          btn(
            t,
            () => {
              if (profile.parts < cost || driver(w) < lv) return
              if (!owned) {
                profile.parts -= cost
                e.weapons.push(key)
              }
              data.setup.mounts[slot] = i
              data.setup.mods[slot] = m
              save()
              mounts()
            },
            false,
            ['Shorter cooldown', 'Wider range', 'Longer effect'][m]
          )
        })
        btn('Back', () => weaponShop(slot))
      },
      false,
      effects[group][i] + ' · Lv ' + lv + ' · ' + (owned ? 'Owned' : cost + ' Parts')
    ).disabled = driver(w) < lv || profile.parts < cost
  })
  btn('Back', mounts)
}
function speedBag(selection = w.stock.map(() => 0)) {
  finishWork()
  const job = w.job
  if (!job) return garage()
  const g = Math.floor(job.index / 3)
  display('Speed-up bag')
  timerLabel()
  let total = 0
  for (const group of [g, 5]) {
    const ids = dur.map((m) => stockId(group, m))
    info(
      (group === 5 ? 'Universal' : technicians[group]) +
        ' · ' +
        ids.reduce((s, i) => s + w.stock[i] * stackInfo(i).mins, 0) +
        ' min owned'
    )
    for (const id of ids) {
      if (!w.stock[id]) continue
      total += selection[id] * stackInfo(id).mins
      const row = document.createElement('div')
      row.className = 'row'
      ui.append(row)
      btn(
        '−',
        () => {
          selection[id]--
          speedBag(selection)
        },
        false,
        '',
        row
      ).disabled = selection[id] === 0
      btn(
        stackInfo(id).mins + ' min',
        () => {},
        false,
        selection[id] + ' / ' + w.stock[id],
        row
      ).disabled = true
      btn(
        '+',
        () => {
          selection[id]++
          speedBag(selection)
        },
        false,
        '',
        row
      ).disabled = selection[id] >= w.stock[id]
    }
  }
  const left = () => Math.max(0, (job.end - Date.now()) / 60000)
  info(total + ' min selected · ' + Math.max(0, Math.ceil(left() - total)) + ' min left')
  if (total > left()) info('Unused time will be lost.')
  btn('Auto-select', () => speedBag(suggest(w.stock, g, Math.ceil(left()))))
  btn(
    'Apply ' + total + ' min',
    () => {
      if (w.job !== job || finishWork()) return garage()
      const amount = useStack(w.stock, g, selection)
      job.end -= amount * 60000
      finishWork()
      save()
      workshopBay()
    },
    true
  ).disabled = !total
  btn('Shop for speed-ups', () => shop(g))
  btn('Back', workshopBay)
}
