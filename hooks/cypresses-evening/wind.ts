// Cypresses in a light wind. The drawing under this file gives the colors; here the GPU lays fine bristly strokes over it, once, along
// the directions of Van Gogh's own brush, lights their ridges, then moves the result very slowly. Positions are in art units, 2400 by 1350, y down.
import { abs, buffer, clamp, cos, exp, floor, fract, max, min, mix, picture, scene, shader, signed, sin, size, smoothstep, sqrt, step, table, time, vec2, vec4 } from 'claude-code/shader'

const W = 2400
const H = 1350
const scale = max(size.x / W, size.y / H)
const artX = (u: number) => W - ((1 - u) * size.x) / scale
const artY = (v: number) => H / 2 - ((v - 0.5) * size.y) / scale
const backU = (x: number) => 1 - ((W - x) * scale) / size.x
const backV = (y: number) => 0.5 - ((y - H / 2) * scale) / size.y
const random = (n: number) => fract(sin(n * 12.9898) * 43758.5453)

// Which way his brush ran, on a grid 60 across and 34 down: five directions to a whole number, 64 steps to a turn.
const upper = table([494807334, 647383201, 545396899, 596248541, 494262175, 545654815, 478021996, 636244561, 238625361, 324551376, 410634017, 596789738, 495073768, 681461921, 545659043, 579205021, 494266336, 562431967, 544602604, 603206412, 188519441, 304378772, 358188963, 649272299, 461265580, 732326112, 545659042, 561899357, 494532641, 562431966, 528361439, 937423760, 220251085, 154215766, 256456869, 716626732, 409902128, 783452384, 545396832, 527812380, 494536802, 579209182, 562170013, 834618316, 171770701, 205866256, 530479532, 801589805, 339987956, 851626398, 494532574, 476948123, 478025891, 595986398, 477755500, 716027023, 339517962, 188019862, 462732338, 885992302, 321371637, 886263503, 341948187, 425817561, 461252900, 613025694, 511044012, 842784328, 169907473, 356832208, 505465853, 1017823030, 449011061, 903585864, 222647767, 374686998, 461519206, 613025694, 578427439, 220500106, 188015629, 206914634, 51629693, 36009894, 564591731, 887074953, 222377301, 340333586, 462322215, 629798814, 529659547, 205566540, 187745519, 1028221926, 971763194, 4281836, 597871601, 869761165, 290014548, 323285835, 129153704, 629536670, 512635789, 272413324, 221817584, 867663088, 869493933, 407726960, 614644591, 818354777, 391996821, 323281607, 1053752105, 612493150, 529135051, 255906638, 248187947, 715894127, 800787373, 766258891, 614640429, 783727008, 493721111, 357368649, 14097322, 595183454, 511851663, 289455285, 767228845, 766495982, 884660621, 393764681, 614374059, 732596643, 544851674, 408503441, 180821170, 475895517, 445012247, 306404531, 885726127, 831970222, 834531599, 324077320, 614107753, 698513763, 561899291, 442865178, 565386619, 138761756, 546204786, 263384047, 902494836, 836472559, 697165519, 221584526, 597060071, 664426787, 562165661, 477218590, 598412603, 206128602, 496393524, 766704684, 885992304, 733941488, 560984844, 153091730, 596793701, 630343906, 562165662, 511305632, 614915119, 459109914, 495127406, 902249580, 801569773, 785051445, 1046520584, 17031177, 579750179, 596523234, 561899357, 511576097, 614640360, 561096283, 511380149, 766946230, 767486767, 850841011, 792778225, 870834313, 579479714, 579479714, 544851676, 511842402, 614103525, 561628892, 599202931, 916900911, 866568939, 749403448, 838025279, 1327107], 'int')
const lower = table([562436193, 562436258, 544581146, 529152162, 596789538, 544855838, 531810985, 717417383, 10947315, 801057978, 51093053, 51658827, 562432032, 545659042, 561616280, 563497186, 579479648, 528078687, 564570602, 768019441, 885971629, 768261046, 86081020, 50606020, 545392607, 528619617, 595703190, 597047457, 562431966, 511039392, 580836269, 850856945, 867617709, 785575088, 838061652, 152826313, 545388511, 528336737, 714737436, 528881761, 562165661, 494266337, 630377453, 783215473, 665779244, 798170421, 988266437, 245903484, 545130526, 477218786, 646838306, 545392737, 562161501, 477489185, 648211244, 698285105, 885725748, 868412269, 48467777, 988278780, 578676701, 459929697, 596244386, 563234977, 545384284, 477489186, 613878765, 650038066, 884665330, 732363696, 720080509, 1038077755, 611444573, 477501859, 528353378, 631134367, 461257119, 511047714, 613350248, 683592687, 716905521, 818625782, 1072934456, 988811598, 561104670, 545396766, 495073702, 647108702, 546453729, 562174051, 562232042, 833567922, 884665588, 818101435, 1072934454, 973111883, 527562526, 313944156, 528361894, 679389601, 529430753, 544610404, 647150188, 785578866, 783481907, 919297333, 955275955, 940835016, 444471594, 716896229, 596510683, 531306592, 511052589, 561625057, 647936813, 751225905, 783743982, 818651111, 955798140, 336855499, 512121065, 628471717, 697947931, 528074590, 494537254, 544053089, 647392684, 834845745, 885443631, 852175940, 1072947329, 253247627, 526497439, 579213411, 683513871, 426608479, 579201057, 614635616, 597056177, 850836462, 784800624, 800800359, 14385613, 136606413, 476952287, 614107172, 768018195, 392804192, 527816806, 682805279, 564038705, 783964906, 682814578, 818642664, 734464766, 120898444, 492677028, 647641318, 750982678, 342218461, 461506728, 697985184, 580803371, 663137133, 767216753, 902508277, 800260922, 120111433, 442337256, 715553135, 799962775, 392017693, 443423020, 681195552, 630585062, 731044716, 932351024, 800573680, 766571530, 170946886, 424748048, 749370026, 664676060, 443139606, 359308076, 714741989, 663091040, 681761959, 101158257, 781871981, 716493772, 238883533, 390378901, 850565799, 663623133, 444720724, 310078574, 681474277, 679339684, 649255914, 221601714, 748026668, 783594575, 152093452], 'int')
const way = buffer({ size: [60, 34], once: true }, p => {
  const i = floor(p.uv.x * 60) + floor((1 - p.uv.y) * 34) * 60
  const word = floor(i / 5)
  const a = (signed(((word < 204 ? upper.at(word) : lower.at(word - 204)) >> ((4 - (i % 5)) * 6)) & 63) / 64) * 6.2831853
  return vec4(0.5 + 0.5 * cos(2 * a), 0.5 + 0.5 * sin(2 * a), 0.5 + 0.5 * cos(a), 0.5 + 0.5 * sin(a))
})

// How much of the neighbourhood is open sky.
const open = buffer({ size: [320, 180], once: true }, p => {
  let light = 0
  for (let j = -2; j < 3; j++) {
    for (let i = -2; i < 3; i++) {
      const c = scene.sample(vec2(p.uv.x + (i * 7 * scale) / size.x, p.uv.y + (j * 7 * scale) / size.y))
      light = light + smoothstep(0.36, 0.44, c.r * 0.3 + c.g * 0.59 + c.b * 0.11)
    }
  }
  return vec4(smoothstep(0.55, 1, light / 25) * (1 - smoothstep(960, 1010, artY(p.uv.y))), 0, 0, 1)
})

// The strokes: two to a cell, the topmost one wins. Color in rgb, thickness of paint in a.
const paint = buffer({ size: [2048, 1024], once: true }, p => {
  const x = artX(p.uv.x)
  const y = artY(p.uv.y)
  const w = way.sample(vec2(x / W, 1 - y / H))
  const c2 = w.x * 2 - 1
  const s2 = w.y * 2 - 1
  const n = sqrt(c2 * c2 + s2 * s2) + 0.0001
  const ax = sqrt(max(0.5 + (0.5 * c2) / n, 0))
  const ay = sqrt(max(0.5 - (0.5 * c2) / n, 0)) * (s2 < 0 ? -1 : 1)
  const base = scene.sample(p.uv)
  const airy = open.sample(p.uv).x
  // The cypress burns upward: its strokes wave from side to side like flames.
  const flame = 0.75 * sin(y * 0.034 + sin(x * 0.021) * 2.2 + x * 0.009) * (1 - airy) * smoothstep(1260, 1120, y) * smoothstep(440, 330, abs(x - 1650))
  const cx = ax * cos(flame) - ay * sin(flame)
  const sy = ax * sin(flame) + ay * cos(flame)
  let r = base.r
  let g = base.g
  let b = base.b
  let thick = 0.3
  for (let k = 0; k < 2; k++) {
    const cell = k < 1 ? 46 : 27
    const long = (k < 1 ? 46 : 27) * (0.8 + 0.2 * airy)
    const wide = (k < 1 ? 10.5 : 6.2) * (0.8 + 0.2 * airy)
    let best = 0
    let from = 0
    let mu = 0
    let mv = 0
    let edge = 0
    for (let q = 0; q < 18; q++) {
      const gx = floor(x / cell) + (q % 3) - 1
      const gy = floor(y / cell) + (floor(q / 3) % 3) - 1
      const id = gx * 7.13 + gy * 113.7 + floor(q / 9) * 31.9 + k * 517.3
      const dx = x - (gx + random(id)) * cell
      const dy = y - (gy + random(id + 1.7)) * cell
      const u = (dx * cx + dy * sy) / long
      const v = (dy * cx - dx * sy) / wide
      const e = u * u * u * u + v * v
      const rank = random(id + 3.1) + 0.01
      if (e < 1 && rank > best) {
        best = rank
        from = id
        mu = u
        mv = v
        edge = e
      }
    }
    if (best > 0) {
      // Back to the middle of the stroke, which picks one color for all of it.
      const ox = x - mu * long * cx + mv * wide * sy
      const oy = y - mu * long * sy - mv * wide * cx
      const c = scene.sample(vec2(backU(ox), backV(oy)))
      const hair = random(floor(mv * 4.5 + 9) + from) * 0.6 + random(floor(mv * 9 + 19) + from * 1.3) * 0.4
      const tone = 1 + (random(from + 5.3) - 0.5) * 0.26 + (hair - 0.5) * 0.12
      const warm = (random(from + 8.9) - 0.5) * 0.07
      const on = (1 - smoothstep(0.72, 1, edge)) * (k < 1 ? 0.8 : 0.62)
      r = mix(r, c.r * (tone + warm), on)
      g = mix(g, c.g * tone, on)
      b = mix(b, c.b * (tone - warm), on)
      // Paint piles up toward the sides and the far end of a stroke.
      thick = mix(thick, 0.28 + 0.34 * hair + 0.26 * mv * mv + 0.14 * mu, 1 - smoothstep(0.8, 1, edge))
    }
  }
  return vec4(r, g, b, clamp(thick, 0, 1))
})

// Light from the upper left catches the ridges.
const lit = buffer({ size: [2048, 1024], once: true }, p => {
  const c = paint.sample(p.uv)
  const a = paint.sample(vec2(p.uv.x - 0.00055, p.uv.y + 0.0011)).a
  const z = paint.sample(vec2(p.uv.x + 0.00055, p.uv.y - 0.0011)).a
  const ridge = clamp((z - a) * 0.75, -0.2, 0.26)
  const glow = 1 + ridge
  return vec4(c.r * glow + max(ridge, 0) * 0.05, c.g * glow + max(ridge, 0) * 0.05, c.b * glow + max(ridge, 0) * 0.04, 1)
})

// Motion. All of it is slow: a breath of wind every ten seconds or so, and paint that creeps along its own strokes.
const CREEP = 30
const REACH = 54

const view = picture(p => {
  const x = artX(p.uv.x)
  const y = artY(p.uv.y)
  const air = open.sample(p.uv).x
  // The cypresses lean from the root, and their tips flutter.
  const root = clamp((1310 - y) / 1310, 0, 1)
  const trees = exp(-((x - 1690) * (x - 1690)) / 190000) * root
  const gust = 0.65 + 0.35 * sin(time * 0.11 + 1)
  const lean = (sin(time * 0.52 - y * 0.0016) * 24 * root + sin(time * 0.83 + x * 0.012 + y * 0.009) * 6 + sin(time * 1.27 + x * 0.031 - y * 0.023) * 3) * trees * gust
  const lift = sin(time * 0.71 + x * 0.017 + y * 0.006) * 4 * trees * gust
  // The wheat passes a slow wave along.
  const grass = smoothstep(1060, 1200, y) * 6 * sin(time * 0.6 - x * 0.011 + y * 0.01) * gust
  // The clouds rock gently from side to side, each band a little behind the one above.
  const drift = (sin(time * 0.314 + y * 0.004) * 8 + sin(time * 0.628 + y * 0.007 + x * 0.002) * 3.5) * air * gust
  const px = x - lean - grass - drift
  const py = y - lift - sin(time * 0.314 + x * 0.003) * 2 * air
  // The sky creeps along the strokes: two copies half a turn apart, each hidden while it starts again.
  const w = way.sample(vec2(x / W, 1 - y / H))
  const fx = (w.z * 2 - 1) * REACH * air
  const fy = (w.w * 2 - 1) * REACH * air
  const off = 0.16 * sin(x * 0.0061 + 1) + 0.16 * sin(y * 0.0083 + x * 0.0027)
  const one = fract(time / CREEP + off)
  const two = fract(time / CREEP + off + 0.5)
  const a = lit.sample(vec2(backU(px - fx * (one - 0.5)), backV(py - fy * (one - 0.5))))
  const b = lit.sample(vec2(backU(px - fx * (two - 0.5)), backV(py - fy * (two - 0.5))))
  const t = smoothstep(0.18, 0.82, abs(one * 2 - 1)) * air
  return vec4(mix(a.r, b.r, t), mix(a.g, b.g, t), mix(a.b, b.b, t), 1)
})

export default shader({ fps: 30, passes: [way, open, paint, lit, view] })
