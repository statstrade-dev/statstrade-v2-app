import * as T from 'three'
import { bodies } from './bodies'
export const names = bodies.map((b) => b.name)
export const paints = [0x09bc91, 0xffc12e, 0xff6522, 0x28adff, 0xff4761, 0x9145ff]
export const tracks = ['Neon Docks', 'Trestle Works', 'Saltglass Basin', 'Skyway Gardens']
const body = (geometry: T.BufferGeometry, color: number) =>
  new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.62 }))
export function kart(i: number) {
  const g = new T.Group(),
    color = paints[i],
    accent = [0xff9e19, 0x9137cc, 0x233444, 0xffffff, 0x15dddb, 0xbdff38][i]
  const place = (shape: T.BufferGeometry, c: number, x: number, y: number, z: number) => {
    const m = body(shape, c)
    g.add(m)
    m.position.set(x, y, z)
    return m
  }
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    place(new T.BoxGeometry(w, h, d), c, x, y, z)
  const ball = (x: number, y: number, z: number, r: number, c: number) =>
    place(new T.SphereGeometry(r, 20, 12), c, x, y, z)
  const width = [1.35, 1.28, 1.56, 1.12, 1.36, 1.15][i]
  box(0, 0.37, 0, width, 0.3, 2.2, 0x17282e)
  box(0, 0.58, 0.05, width, 0.28, 1.9, color)
  box(0, 0.52, 1.15, 1.76, 0.22, 0.24, accent)
  box(0, 0.48, -1.05, 1.68, 0.25, 0.22, accent)
  ball(0, 0.65, 0.76, 0.58, color).scale.set(width * 0.94, 0.54, 0.92)
  box(0, 0.91, 0.86, 0.22, 0.08, 0.57, accent)
  ball(0, 1, -0.25, 0.5, accent)
  ball(0, 1.66, -0.23, 0.69, color)
  ball(0, 1.65, -0.01, 0.65, 0x0c2330).scale.set(1.02, 0.62, 0.87)
  ball(0, 1.71, -0.24, 0.689, accent).scale.set(0.22, 1.01, 1.01)
  for (const side of [-1, 1]) {
    box(0.7 * side, 0.53, 0, 0.34, 0.39, 0.83, accent)
    ball(side * 0.43, 1, 0.29, 0.18, color)
    box(side * 0.49, 0.73, -0.86, 0.26, 0.17, 0.21, 0xff3f21)
    for (const z of [-0.76, 0.74]) {
      const wheel = new T.Group()
      wheel.name = 'wheel'
      wheel.position.set(0.84 * side, 0.38, z)
      g.add(wheel)
      for (const [r, w, c] of [
        [0.395, 0.4, 0x152131],
        [0.25, 0.42, accent],
        [0.15, 0.44, 0x426074],
      ]) {
        const m = body(new T.CylinderGeometry(r, r, w, 16), c)
        m.rotation.z = Math.PI / 2
        wheel.add(m)
      }
    }
  }
  // Body-specific silhouettes remain visible without workshop equipment.
  for (const side of [-1, 1]) {
    switch (i) {
      case 0:
        box(side * 0.56, 0.76, 0.68, 0.13, 0.08, 0.86, accent).rotation.y = -side * 0.24
        break
      case 1:
        ball(side * 0.61, 0.86, -0.76, 0.34, color).scale.set(0.8, 0.8, 1.65)
        box(side * 0.61, 0.87, -1.25, 0.27, 0.24, 0.26, accent)
        break
      case 2:
        for (const z of [-0.76, 0.74]) box(side * 0.84, 0.82, z, 0.53, 0.23, 0.96, color)
        box(side * 0.74, 0.65, 1.27, 0.51, 0.42, 0.28, 0x263d45)
        break
      case 3:
        box(side * 0.87, 0.54, 1.19, 0.09, 0.32, 0.55, color)
        box(side * 0.51, 0.92, -0.81, 0.08, 0.58, 0.73, color).rotation.x = 0.38
        break
      case 4:
        box(side * 0.8, 0.79, 0, 0.34, 0.14, 1.47, accent).rotation.y = -side * 0.32
        box(side * 0.8, 0.87, -0.76, 0.16, 0.38, 0.65, color).rotation.z = -side * 0.4
        break
      case 5:
        ball(side * 0.53, 0.91, -0.87, 0.3, accent).scale.set(0.92, 1, 1.95)
        box(side * 0.54, 1.25, -0.91, 0.11, 0.69, 0.54, color).rotation.x = -0.47
        break
    }
  }
  if (i % 2) {
    box(0, 1.06, -1.01, 1.9, 0.11, 0.38, accent)
    for (const x of [-0.58, 0.58]) box(x, 0.82, -1, 0.09, 0.51, 0.12, 0x233143)
  }
  return g
}
export const plans = [
  [
    [0, 0],
    [85, 0],
    [124, 35],
    [110, 94],
    [58, 85],
    [30, 135],
    [-54, 125],
    [-92, 70],
    [-77, 14],
  ],
  [
    [0, 0],
    [80, 0],
    [115, 45],
    [57, 76],
    [97, 128],
    [22, 166],
    [-18, 107],
    [-90, 122],
    [-117, 57],
    [-60, 4],
  ],
  [
    [0, 0],
    [115, 0],
    [150, 57],
    [98, 112],
    [2, 88],
    [-44, 154],
    [-124, 115],
    [-114, 40],
    [-58, 1],
  ],
  [
    [0, 0],
    [100, 0],
    [145, 42],
    [91, 76],
    [139, 132],
    [86, 168],
    [36, 99],
    [-10, 155],
    [-101, 141],
    [-39, 69],
    [-110, 35],
    [-69, 0],
  ],
]
export function path(i: number) {
  return new T.CatmullRomCurve3(
    plans[i].map(([x, z]) => new T.Vector3(x, 0, z)),
    true
  )
    .getSpacedPoints(480)
    .slice(0, -1)
}
export function road(i: number) {
  const group = new T.Group(),
    points = path(i),
    palette = [0x267b87, 0x7c7770, 0xe6acb1, 0x42b48b]
  const colors = new Map<number, T.Vector3[]>()
  function brick(c: number, p: T.Vector3, w: number, h: number, d: number, angle = 0) {
    const a = colors.get(c) ?? []
    a.push(p, new T.Vector3(w, h, d), new T.Vector3(0, angle, 0))
    colors.set(c, a)
  }
  brick(palette[i], new T.Vector3(0, -1, 0), 600, 1.7, 600)
  for (let j = 0; j < 480; j++) {
    const v = points[j],
      dir = points[(j + 1) % 480].clone().sub(v),
      length = dir.length(),
      ang = Math.atan2(dir.x, dir.z)
    const at = (x: number, y: number) =>
      v.clone().add(new T.Vector3(Math.cos(ang) * x, y, -Math.sin(ang) * x))
    brick(0x405165, at(0, 0), 17, 0.12, length + 2, ang)
    if (j % 6 === 0) brick(0x8fa3ad, at(0, 0.072), 0.12, 0.02, 2.2, ang)
    for (const side of [-1, 1]) {
      const open = i === 2 && j > 120 && j < 220
      if (!open)
        brick(
          j % 6 < 3 ? 0xff813a : 0xfff5d2,
          at(8.25 * side, 0.17),
          0.75,
          0.34,
          length + 0.45,
          ang
        )
      if (j % 11 === 0) {
        const x = (14 + ((j * 7) % 8)) * side
        if (i === 0 || i === 1) {
          brick(j % 3 === 0 ? 0xef772f : 0x0baba5, at(x, 1.15), 4, 2.3, 5, ang)
          brick(0xffefcf, at(x, 2.34), 4.1, 0.16, 5.1, ang)
        } else {
          brick(i === 2 ? 0xf5ceea : 0x186453, at(x, 1.5), 2, 3, 2, ang)
          brick(i === 2 ? 0xffffff : 0x90d951, at(x, 3), 3.9, 2, 3.9, ang)
        }
      }
      if (j % 80 === 0) {
        brick(0x163443, at(9 * side, 3.1), 0.75, 6.2, 0.75, ang)
      }
    }
    if (j % 80 === 0) brick(j ? 0xffa428 : 0x11ba92, at(0, 6.2), 19, 0.9, 1, ang)
  }
  for (let j = -8; j < 8; j++)
    for (let k = 0; k < 2; k++)
      brick((j + k) % 2 ? 0xffffff : 0x101827, new T.Vector3(k, 0.09, j + 0.5), 1, 0.02, 1)
  for (const [c, a] of colors) {
    const mesh = new T.InstancedMesh(
      new T.BoxGeometry(),
      new T.MeshLambertMaterial({ color: c }),
      a.length / 3
    )
    const obj = new T.Object3D()
    for (let j = 0; j < a.length; j += 3) {
      obj.position.copy(a[j])
      obj.scale.copy(a[j + 1])
      obj.rotation.y = a[j + 2].y
      obj.updateMatrix()
      mesh.setMatrixAt(j / 3, obj.matrix)
    }
    group.add(mesh)
  }
  return group
}
