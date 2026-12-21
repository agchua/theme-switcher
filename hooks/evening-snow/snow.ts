// Evening snow. The drawing under this file is the whole print; here the travellers walk, snow falls and the branches stir.
// Art units are 2400 by 1350, y down. The travellers' outlines keep the units of the old print, counted from the corner of their own box.
import { abs, buffer, clamp, floor, fract, max, min, mix, picture, scene, shader, signed, sin, size, smoothstep, sqrt, step, table, time, vec2, vec4 } from 'claude-code/shader'

const W = 2400
const H = 1350
const scale = max(size.x / W, size.y / H)
const artX = (u: number) => W - ((1 - u) * size.x) / scale
const artY = (v: number) => H / 2 - ((v - 0.5) * size.y) / scale
const backU = (x: number) => 1 - ((W - x) * scale) / size.x
const backV = (y: number) => 0.5 - ((y - H / 2) * scale) / size.y
const random = (n: number) => fract(sin(n * 12.9898) * 43758.5453)

// The travellers' box: its corner in art units, its size, and art units for one unit of the print.
const K = 1.18421
const LEFT = 569 * K
const TOP = 672 * K
const WIDE = 400
const TALL = 404

// Outlines of the travellers, x and y in one number; 262144 marks the last corner of a shape. Then ropes and staff, two numbers each.
const corners = table([5700, 4693, 6758, 11382, 18052, 25742, 31891, 36500, 40078, 42133, 71851, 79021, 85673, 93345, 98457, 103566, 118923, 125072, 134293, 148121, 148108, 130175, 124030, 117877, 108661, 104563, 107632, 118892, 132204, 132710, 126559, 118875, 108632, 102482, 97363, 92763, 90722, 88159, 85087, 83049, 78951, 75869, 59987, 42061, 35905, 35379, 30769, 26675, 24109, 20523, 14378, 270900, 73256, 73783, 77380, 85577, 95816, 102468, 107575, 108072, 106008, 99855, 92172, 82959, 338456, 95896, 92832, 91823, 94404, 101070, 111312, 119498, 123580, 124069, 119445, 111248, 364689, 36490, 42154, 45236, 48814, 304268, 10957, 8929, 10995, 19219, 26404, 35125, 44865, 56649, 78161, 82779, 89446, 93025, 94043, 96097, 108913, 121719, 163202, 164708, 168802, 199003, 201558, 198985, 185674, 176969, 179009, 190783, 200507, 201517, 182571, 184609, 174879, 175380, 179476, 178943, 172798, 166646, 161529, 159493, 154885, 130301, 121601, 116471, 106233, 101101, 93932, 92387, 90319, 85704, 82635, 82644, 85725, 80599, 70341, 64191, 53432, 44720, 34479, 24243, 278205], 'int')
const cords = table([28199, 76311, 28202, 74280, 28205, 73773, 28207, 77379, 47271, 96919, 48302, 101548, 48305, 93364, 50357, 96458, 93391, 169685], 'int')

// x: how far inside the outlines a point is. y: the same for the ropes and the staff. Both 0.5 at the edge, 16 print units from 0 to 1.
const shape = buffer({ size: [640, 646], once: true }, p => {
  const x = p.uv.x * WIDE
  const y = (1 - p.uv.y) * TALL
  let near = 400
  let odd = 0
  let inside = 0
  let firstX = 0
  let firstY = 0
  let ax = 0
  let ay = 0
  let fresh = 1
  // A loop may take 64 turns at most, so the corners go round in three lots.
  for (let lot = 0; lot < 3; lot++) {
    for (let turn = 0; turn < 47; turn++) {
      const word = corners.at(lot * 47 + turn)
      const bx = signed(word & 511)
      const by = signed((word >> 9) & 511)
      const last = signed((word >> 18) & 1)
      if (fresh > 0.5) {
        firstX = bx
        firstY = by
        ax = bx
        ay = by
      }
      fresh = 0
      // The side from the corner before, and for the last corner also the side that closes the shape.
      for (let k = 0; k < 2; k++) {
        const cx = k < 1 ? ax : bx
        const cy = k < 1 ? ay : by
        const dx = k < 1 ? bx : last > 0.5 ? firstX : bx
        const dy = k < 1 ? by : last > 0.5 ? firstY : by
        const ux = dx - cx
        const uy = dy - cy
        const t = clamp(((x - cx) * ux + (y - cy) * uy) / max(ux * ux + uy * uy, 0.0001), 0, 1)
        const ex = x - cx - t * ux
        const ey = y - cy - t * uy
        near = min(near, sqrt(ex * ex + ey * ey))
        if (cy > y !== dy > y) {
          if (x < cx + ((y - cy) * ux) / (abs(uy) < 0.0001 ? 0.0001 : uy)) {
            odd = 1 - odd
          }
        }
      }
      ax = bx
      ay = by
      if (last > 0.5) {
        inside = max(inside, odd)
        odd = 0
        fresh = 1
      }
    }
  }
  let cord = 400
  for (let i = 0; i < 9; i++) {
    const a = cords.at(i * 2)
    const b = cords.at(i * 2 + 1)
    const cx = signed(a & 511)
    const cy = signed((a >> 9) & 511)
    const ux = signed(b & 511) - cx
    const uy = signed((b >> 9) & 511) - cy
    const t = clamp(((x - cx) * ux + (y - cy) * uy) / (ux * ux + uy * uy), 0, 1)
    const ex = x - cx - t * ux
    const ey = y - cy - t * uy
    cord = min(cord, sqrt(ex * ex + ey * ey))
  }
  return vec4(clamp(0.5 + ((inside > 0.5 ? 1 : -1) * near) / 16, 0, 1), clamp(0.5 + (2.4 - cord) / 16, 0, 1), 0, 1)
})

// Motion. Everything repeats after LOOP seconds, so nothing ever jumps. The travellers cross the picture once in that time.
const LOOP = 352
const TURN = 6.2831853 / LOOP
const SPAN = 2857
const ENTER = 1726
const PACE = SPAN / LOOP
const STEP = LOOP / 90
const STRIDE = (PACE * STEP) / 4 / K

const view = picture(p => {
  const x = artX(p.uv.x)
  const y = artY(p.uv.y)
  const now = fract(time / LOOP) * LOOP
  const gust = 0.6 + 0.4 * sin(now * TURN * 6)

  // Branches: the crown sways, the twigs tremble, the trunks stand.
  const high = clamp((900 - y) / 900, 0, 1)
  const tree = smoothstep(1560, 1680, x) * smoothstep(1010, 900, y)
  const sway = (sin(now * TURN * 25 + y * 0.002) * 4.2 * high * high + sin(now * TURN * 43 + x * 0.019 + y * 0.013) * 1.5) * tree * gust
  const nod = sin(now * TURN * 34 + x * 0.015 - y * 0.006) * 1.6 * tree * high * gust
  const under = scene.sample(vec2(backU(x - sway), backV(y - nod)))
  let r = under.r
  let g = under.g
  let b = under.b

  // Where the travellers stand in the drawing, put back the ground behind them.
  const hx = (x - LEFT) / K
  const hy = (y - TOP) / K
  const boxed = step(0, hx) * step(hx, WIDE) * step(0, hy) * step(hy, TALL)
  const hole = shape.sample(vec2(hx / WIDE, 1 - hy / TALL))
  const gone = boxed * max(smoothstep(0.1, 0.2, hole.x), smoothstep(0.24, 0.34, hole.y))
  const shore = (709 + 1.6 * sin((hx + 460) / 31) + sin((hx + 460) / 11)) * K
  const brow = (878 + hx * 0.1716 + 2.8 * sin((hx / 402) * 3.14159)) * K
  const f = clamp((y - 838) / 282, 0, 1)
  const s = clamp((y - 960) / 390, 0, 1)
  const inField = step(shore, y) * step(y, brow)
  const onSnow = step(brow, y)
  const line = max(1 - smoothstep(1.1, 2.2, abs(y - brow)), 1 - smoothstep(0.8, 1.8, abs(y - shore)))
  const gr = mix(mix(0.102, 0.1373, clamp((y - 735) / 115, 0, 1)), f < 0.2 ? mix(0.565, 0.4957, f / 0.2) : f < 0.62 ? mix(0.4957, 0.3893, (f - 0.2) / 0.42) : mix(0.3893, 0.3328, (f - 0.62) / 0.38), inField) * (1 - onSnow) + onSnow * (s < 0.45 ? mix(0.5967, 0.5674, s / 0.45) : mix(0.5674, 0.4329, (s - 0.45) / 0.55))
  const gg = mix(mix(0.2824, 0.3373, clamp((y - 735) / 115, 0, 1)), f < 0.2 ? mix(0.6142, 0.5422, f / 0.2) : f < 0.62 ? mix(0.5422, 0.4316, (f - 0.2) / 0.42) : mix(0.4316, 0.3729, (f - 0.62) / 0.38), inField) * (1 - onSnow) + onSnow * (s < 0.45 ? mix(0.6477, 0.6159, s / 0.45) : mix(0.6159, 0.4699, (s - 0.45) / 0.55))
  const gb = mix(mix(0.4706, 0.5333, clamp((y - 735) / 115, 0, 1)), f < 0.2 ? mix(0.679, 0.6063, f / 0.2) : f < 0.62 ? mix(0.6063, 0.4947, (f - 0.2) / 0.42) : mix(0.4947, 0.4355, (f - 0.62) / 0.38), inField) * (1 - onSnow) + onSnow * (s < 0.45 ? mix(0.714, 0.679, s / 0.45) : mix(0.679, 0.518, (s - 0.45) / 0.55))
  r = mix(r, mix(gr, 0.039, line), gone)
  g = mix(g, mix(gg, 0.063, line), gone)
  b = mix(b, mix(gb, 0.106, line), gone)

  // How far along the path they are, to the right of where they were drawn. The path climbs gently to the left.
  const way = ENTER - fract((PACE * now + ENTER) / SPAN) * SPAN
  const climb = 0.145 * way + (way < 0 ? 0.00004 * way * way : 0)

  // Footprints behind them, filling up with snow.
  for (let k = 0; k < 2; k++) {
    const heel = (k < 1 ? 693 : 896) * K
    const ground = (k < 1 ? 956 : 1062) * K
    const n = floor((x - heel) / 27 + 0.5)
    const at = n * 27
    const side = fract(n * 0.5) * 4 - 1
    const px = (x - heel - at - side * 2) / 9.5
    const py = (y - ground - 0.145 * at - 0.00004 * at * at - side * 6) / 3.6
    const since = at - way < 0 ? at - way + SPAN : at - way
    const mark = (1 - smoothstep(0.6, 1.1, px * px + py * py)) * step(at, -20) * step(8, since) * (1 - smoothstep(350, 1050, since)) * 0.8
    r = mix(r, 0.325, mark)
    g = mix(g, 0.373, mark)
    b = mix(b, 0.439, mark)
  }

  // The travellers. Find which point of the drawing lands here, limb by limb.
  let qx = (x - way - LEFT) / K
  let qy = (y - climb - TOP) / K
  const rear = step(178 + (qy - 90) * 0.28, qx)
  const beat = now / STEP
  // Two baskets swing from the pole.
  const swing1 = sin(now * TURN * 90) * 0.03 * max(qy - 54, 0) * step(qx, 74)
  const swing2 = sin(now * TURN * 90 + 1) * 0.022 * max(qy - 90, 0) * smoothstep(142, 166, qx) * (1 - rear)
  // Five legs show. Each foot rests on the snow while the body passes over it, then lifts and swings ahead.
  const leg = rear < 0.5 ? (qx < 114 ? 0 : 0.5) : qx < 286 ? 0.2 : qx < 325 ? 0.7 : 0.2
  const hip = rear < 0.5 ? 190 : qx < 286 ? 244 : 336
  const reach = rear < 0.5 ? 74 : qx < 286 ? 96 : 52
  const u = fract(beat + leg)
  const rest = u < 0.5 ? -1 + 4 * u : 3 - 4 * u
  const lift = u < 0.5 ? 0 : sin((u - 0.5) * 6.2831853) * 5
  const limb = clamp((qy - hip) / reach, 0, 1) * (rear < 0.5 ? step(72, qx) * step(qx, 164) : step(226, qx) * step(qx, 360) * (qx < 286 ? 0.5 : step(336, qy)))
  const bob = sin((beat + rear * 0.2) * 12.566371) * 1.1
  // A leg that swings never picks up its neighbour's paint.
  const split = rear < 0.5 ? 114 : qx < 286 ? 286 : 325
  const before = qx - split
  qx = qx - rest * STRIDE * limb - swing1 - swing2
  const own = limb > 0.02 && before * (qx - split) < 0 ? 0 : 1
  // Between the middle leg and the cloak behind it there is shadow, not snow.
  const shade = own < 0.5 && split > 285 && split < 287 ? 1 : 0
  qy = qy + lift * limb - bob * (1 - limb)
  const seen = max(own, shade) * step(1, qx) * step(qx, WIDE - 1) * step(1, qy) * step(qy, TALL - 1)
  const form = shape.sample(vec2(qx / WIDE, 1 - qy / TALL))
  const cloth = scene.sample(vec2(backU(qx * K + LEFT), backV(qy * K + TOP)))
  const dark = 1 - smoothstep(0.13, 0.3, cloth.r * 0.3 + cloth.g * 0.59 + cloth.b * 0.11)
  const body = seen * max(smoothstep(0.47, 0.53, form.x), step(0.5, form.y) * dark)
  r = mix(r, mix(cloth.r, 0.039, shade), body)
  g = mix(g, mix(cloth.g, 0.063, shade), body)
  b = mix(b, mix(cloth.b, 0.106, shade), body)

  // Now and then a little snow slides off a branch.
  const slip = now / 20
  const turn = floor(slip)
  const fall = fract(slip) * 20
  const fromX = random(turn + 3.1) < 0.5 ? 1752 : 1800
  const fromY = random(turn + 3.1) < 0.5 ? 262 : 800
  let dust = 0
  for (let i = 0; i < 4; i++) {
    const late = fall - random(i + 0.7) * 1.6
    const dx = x - fromX - (random(i * 3.3 + turn) - 0.5) * 34 - sin(late * 1.3 + i) * 4
    const dy = y - fromY - late * 30 - random(i * 5.1 + turn) * 12
    const big = 2 + random(i * 7.7) * 2.6
    dust = max(dust, (1 - smoothstep(big * 0.5, big * 1.4, sqrt(dx * dx + dy * dy))) * smoothstep(0, 0.6, late) * (1 - smoothstep(3.5, 6.5, late)))
  }

  // Falling snow in three depths, slow and slanting.
  let snow = dust * 0.8
  for (let k = 0; k < 3; k++) {
    const cell = k < 1 ? 84 : k < 2 ? 138 : 232
    const rows = floor(((k < 1 ? 17 : k < 2 ? 25 : 36) * LOOP) / cell + 0.5)
    const sx = x + y * 0.16 + k * 41
    const col = floor(sx / cell)
    const sy = y - (now * rows * cell) / LOOP + random(col * 3.7 + k) * cell
    const row = floor(sy / cell)
    const id = col * 17.31 + fract(row / rows) * rows * 5.77 + k * 91.7
    const fx = fract(sx / cell) - 0.5 - (random(id) - 0.5) * 0.62 - sin(now * TURN * (k < 1 ? 31 : 23) + random(id + 9) * 6.28) * 0.07
    const fy = fract(sy / cell) - 0.5 - (random(id + 1.9) - 0.5) * 0.74
    const big = (k < 1 ? 1.7 : k < 2 ? 2.7 : 4.1) * (0.75 + 0.5 * random(id + 4.2))
    const far = sqrt(fx * fx + fy * fy) * cell
    snow = max(snow, (1 - smoothstep(big * 0.55, big * 1.35, far)) * (k < 1 ? 0.42 : k < 2 ? 0.6 : 0.5))
  }
  return vec4(mix(r, 0.8, snow), mix(g, 0.85, snow), mix(b, 0.91, snow), 1)
})

export default shader({ fps: 30, passes: [shape, view] })
