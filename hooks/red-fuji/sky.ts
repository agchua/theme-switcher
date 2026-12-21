// Red Fuji through day and night: drifting clouds, sun and moon, stars, passing rain. Positions are in the picture's own units: 2400 across, 1350 down, y pointing down.
// The two tables are measured from Hokusai's print: the mountain's ridge, and each cloud's middle, half length and thickness.
import { abs, buffer, clamp, exp, floor, fract, max, min, mix, picture, scene, shader, signed, sin, size, smoothstep, sqrt, step, table, time, vec2, vec4 } from 'claude-code/shader'

const W = 2400
const H = 1350
const TOP = 110
const DEEP = 800

const ridge = table([1247, 1248, 1248, 1245, 1241, 1236, 1232, 1230, 1228, 1226, 1223, 1218, 1212, 1206, 1201, 1198, 1197, 1197, 1195, 1193, 1189, 1185, 1183, 1182, 1183, 1183, 1182, 1179, 1173, 1168, 1163, 1159, 1157, 1155, 1152, 1147, 1142, 1136, 1132, 1130, 1130, 1131, 1130, 1128, 1125, 1121, 1118, 1117, 1116, 1116, 1114, 1110, 1104, 1097, 1092, 1088, 1085, 1083, 1078, 1076, 1072, 1069, 1067, 1065, 1064, 1063, 1060, 1058, 1053, 1048, 1043, 1036, 1031, 1028, 1022, 1019, 1018, 1019, 1019, 1018, 1015, 1011, 1007, 1006, 1003, 1000, 999, 997, 995, 993, 987, 985, 981, 972, 968, 962, 961, 961, 957, 953, 950, 947, 947, 944, 940, 933, 929, 926, 921, 918, 914, 910, 907, 901, 897, 894, 887, 883, 878, 873, 871, 865, 861, 856, 853, 847, 842, 837, 834, 831, 827, 819, 814, 810, 807, 802, 795, 788, 783, 779, 773, 767, 761, 751, 746, 742, 738, 732, 726, 719, 714, 707, 700, 693, 686, 677, 669, 662, 657, 648, 638, 631, 625, 615, 602, 595, 590, 585, 578, 566, 556, 550, 547, 536, 526, 516, 505, 495, 487, 484, 473, 463, 451, 440, 433, 426, 416, 410, 403, 396, 388, 381, 367, 350, 339, 333, 320, 317, 331, 323, 323, 327, 317, 315, 320, 325, 331, 339, 348, 363, 377, 392, 404, 416, 428, 439, 451, 459, 472, 482, 492, 508, 516, 523, 529, 539, 546, 556, 563, 572, 579, 585, 593, 602, 611, 618, 626, 631, 637, 646, 654, 662, 669, 675, 682, 690, 698, 705, 713, 720, 728, 735, 743, 751, 758, 766])
// Each cloud is packed into one whole number: 11 bits of x, 9 of y, 7 of half length and 5 of thickness, all halved.
const clouds = table([1397312586, 1300745132, 445209386, 346327305, 1992910952, 891578441, 1026127944, 1600489484, 82397192, 1661601674, 2047092489, 44328649, 1619543754, 1845818954, 75929035, 1984275850, 1145492843, 1661388106, 1321612619, -2102999765, 1661228329, 1114248456, 891962630, 273065162, 463869131, 1388971174, 1376052360, 134874248, 1491510410, -2065083254, 1967572074, 2009740358, 885539880, 675697707, 1319662600, -1895406582, -2113260536, 2018022376, 623154120, 998654920, 319439782, 65549224, 1212490630, 648692614, 258491272, -1876294810, -1994079418, 680031016, 990327594, -2130156792, 503866120, 908440295, 1839579879, -2147102008, 1516536422, 1011188326, 1768391270, 1191563847, 1676120646, 2126824005, 1080332870, 898011718, 1126756868, 1109762569, -2086354427, -1964490300, -1884806714, -1958145626, 1237995946, 1036489124, -2044370555, -1882639994, 1808331141, 1051234628, -1987591868, 1110220234, 273730764, 1454414956, 1282395084, 1468975976, 1131260750, 1043020588, 938551976, 2087803528, 357534188, 1752000776, 499853580, -1966409528, 1437440136, 407722056, 1995389003, 1018116171, 1622104070, 107837288, -1978718392, 2056083144, 1428989577, 674064008, 2018248328, 1363850858, 1103873576, 1758238249, 464287241, 651257352, -2054269497, -1991457368, 84825482, -1903319705, 1772807530, 1213097322, 111867178, 386802954, 1955480778, -1921952565, 1785808043, -2020604793, -1890855834, 1724789830, 1772860422, 734950410, -2054441978, 1546380230, 191636422, 1030771656, 2098238376, 1370379140, 684467078, 892228496, 890061640, 1903182664, 38515494, 1712243459, -1888587100, 80683624, 598663752, 800039427, 1349222918, 1685070344, 1462464998, 684691939, 285946246, -1785757309, 818631014, 1504354628, 621842758, 787231046, 1353457990, 1234215238, 2041233732, -1844412154, 1125482480, 1572539730, 890719510, -1824846638, 612031602, 544787342, 1282628428, 1326566028, 1054411178, 133376268, 689170632, 1817557198, 1996105934, 1098152075, 99735692, 615876686, 748046348, 1136269326, 1826150346, 917645258, 1335269293, 1754568523, 681170764, 1553581708, 787768968, 150586956, 1192777294, -1991092694, 253187592, -1961257460, 403846666, 1033037291, -2085333556, 2006115782, 817042886, 1318553032, 1414813068, 380921192, 1479701830, 1186350380, -2028583636, 1800606982, 137647372, 542307590, 1597089002, 2090292424, -2049743674, 1144095947, 601326800, 1016591566, 2008302796, 16205000, -1938307929, 83371143, 1691866247, 1868018830, -1854651252, 712504391, 1496855566, 118879212, 381060076, 1559425928, 1532208006, 1157055368, 1007924038, 730989382, 1171436296, 970592906, 1329103465, 924058190, 863609414, 1528070632, 831861127, 920146310, 496640362], 'int')
const EACH = 75

// How far inside cloud `i` a point is, in units; below 0 is open sky. Puffy on top, nearly flat beneath.
const inside = (i: number, x: number, y: number) => {
  const n = clouds.at(i)
  const c = vec4(signed((n >>> 21) & 2047) * 2, signed((n >>> 12) & 511) * 2, signed((n >>> 5) & 127) * 2, signed(n & 31) * 2)
  const across = x - c.x - W * floor((x - c.x) / W + 0.5)
  const u = min(abs(across) / c.z, 1)
  const taper = sqrt(1 - u * u * u)
  const puffs = abs(sin(across * 0.041 + c.x)) * 0.34 + abs(sin(across * 0.093 + c.y)) * 0.3 + abs(sin(across * 0.157 + c.x)) * 0.16
  const middle = c.y - across * 0.03
  const top = middle - c.w * taper * (0.22 + puffs * 0.62)
  const foot = middle + c.w * taper * (0.36 + 0.14 * sin(across * 0.045 + c.x))
  return min(y - top, foot - y) - 4 * smoothstep(0.9, 1, u) - max(abs(across) - c.z, 0) * 0.6
}

// Drawn once, then it only slides along: high, middle and low clouds, one to a channel, joined end to end.
const strip = buffer({ size: [1280, 448], once: true, wrap: 'repeat' }, p => {
  const x = p.uv.x * W
  const y = TOP + p.uv.y * DEEP
  let high = -9
  let mid = -9
  let low = -9
  for (let j = 0; j < 5; j++) {
    for (let k = 0; k < 15; k++) {
      const i = j * 15 + k
      high = max(high, inside(i, x, y))
      mid = max(mid, inside(i + EACH, x, y))
      low = max(low, inside(i + EACH * 2, x, y))
    }
  }
  return vec4(clamp(0.5 + high / 16, 0, 1), clamp(0.5 + mid / 16, 0, 1), clamp(0.5 + low / 16, 0, 1), 1)
})

// Seconds for a whole day and night. It opens in the dark, just before sunrise.
const DAY = 300
const PACE = vec4(26, 18, 12, 0)

const hour = fract(time / DAY + 0.955)
const turn = hour * 6.2831853
const height = sin(turn)
const reach = sin(turn + 1.5707963)
const day = smoothstep(0.2, 0.7, height)
const night = smoothstep(-0.02, 0.26, -height)
const early = (1 - day - night) * smoothstep(-0.3, 0.3, reach)
const late = 1 - day - night - early
// How strongly the sun shines: full from the moment it clears the hills, gone soon after it sets.
const shine = smoothstep(-0.02, 0.1, height)
const slanting = shine * (1 - 0.65 * day)

// Rain comes in the afternoon and again late at night, so it never hides a sunrise or a sunset.
const spell = (from: number, to: number) => smoothstep(from, from + 0.02, hour) * (1 - smoothstep(to - 0.02, to, hour))
const wet = max(spell(0.27, 0.37), spell(0.76, 0.88))

const random = (n: number) => fract(sin(n * 12.9898) * 43758.5453)
const tint = (atDawn: number, inDay: number, atDusk: number, atNight: number) => atDawn * early + inDay * day + atDusk * late + atNight * night

// Long thin lines falling along their own length, so no spot flickers as they pass.
const rain = (x: number, y: number, gap: number, speed: number, seed: number, scale: number) => {
  const slant = x + y * 0.2
  const column = floor(slant / gap)
  const luck = random(column + seed)
  const along = fract((y - time * speed * (0.85 + luck * 0.3)) / 620 + luck * 7)
  const off = abs(slant - (column + 0.3 + luck * 0.4) * gap) * scale
  return (1 - smoothstep(0.35, 1.15, off)) * smoothstep(0, 0.05, along) * (1 - smoothstep(0.55, 0.68, along)) * step(0.3, luck)
}

const sky = picture(p => {
  const scale = max(size.x / W, size.y / H)
  const x = W - (size.x - p.point.x) / scale
  const y = H / 2 - (p.point.y - size.y / 2) / scale

  // Where the sun is, and how near this point is to it: a tight blaze, a wide glow.
  const crest = 905 - 46 * sin(x * 0.0047 + 0.6) - 24 * sin(x * 0.0113 + 2) - 7 * abs(sin(x * 0.034)) + x * 0.03
  const above = 1 - smoothstep(crest - 1 / scale, crest + 1 / scale, y)
  const sunX = x - (1080 - 820 * reach)
  const sunY = y - (960 - 640 * height)
  const away = sqrt(sunX * sunX + sunY * sunY)
  const clear = 1 - 0.85 * wet
  const blaze = exp(-away / 120) * shine * clear
  const glow = exp(-away / 270) * shine * clear

  // Bokashi: each color wiped level into the next, from ink at the top to the light along the horizon.
  const upper = smoothstep(0, 520, y)
  const lower = smoothstep(430, 930, y)
  let r = mix(mix(tint(0.05, 0.03, 0.05, 0.004), tint(0.2, 0.08, 0.18, 0.012), upper), tint(0.46, 0.25, 0.45, 0.03), lower)
  let g = mix(mix(tint(0.12, 0.12, 0.05, 0.008), tint(0.22, 0.28, 0.12, 0.035), upper), tint(0.3, 0.38, 0.18, 0.08), lower)
  let b = mix(mix(tint(0.3, 0.33, 0.2, 0.04), tint(0.36, 0.49, 0.28, 0.1), upper), tint(0.27, 0.46, 0.16, 0.15), lower)
  r = r + glow * tint(0.95, 0.35, 1.6, 0) + blaze * 0.8
  g = g + glow * tint(0.55, 0.28, 0.8, 0) + blaze * tint(0.42, 0.68, 0.2, 0)
  b = b + glow * tint(0.12, 0.12, 0.1, 0) + blaze * tint(0.2, 0.55, 0.05, 0)

  // Stars, one to a square of sky at most.
  const cellX = floor(x / 64)
  const cellY = floor(y / 64)
  const pick = random(cellX + cellY * 57)
  const starX = x - (cellX + 0.2 + 0.6 * random(cellX + cellY * 31 + 5)) * 64
  const starY = y - (cellY + 0.2 + 0.6 * random(cellX + cellY * 83 + 9)) * 64
  const star = (1 - smoothstep(1.1, 2.4, sqrt(starX * starX + starY * starY))) * step(0.55, pick) * night * (1 - lower) * (0.4 + pick * 0.5)
  r = r + star * 0.75
  g = g + star * 0.75
  b = b + star * 0.65

  // The moon follows the sun's path half a day behind. Both set behind the hills.
  const moonX = x - (1080 + 820 * reach)
  const moonY = y - (960 + 640 * height)
  const far = sqrt(moonX * moonX + moonY * moonY)
  const halo = exp(-far / 130) * night * clear * 0.3
  const sun = above * (1 - smoothstep(60, 60 + 1.5 / scale, away))
  const moon = above * (1 - smoothstep(44, 44 + 1.5 / scale, far))
  r = mix(mix(r + halo * 0.8, tint(1, 1, 1, 0.9), sun), 0.8, moon)
  g = mix(mix(g + halo * 0.85, tint(0.97, 0.97, 0.5, 0.3), sun), 0.79, moon)
  b = mix(mix(b + halo, tint(0.84, 0.86, 0.22, 0.1), sun), 0.68, moon)

  // High clouds are nearer, so they pass faster. They swell and close up as rain comes.
  const v = clamp((y - TOP + sin(x * 0.006 + time * 0.25) * 1.5) / DEEP, 0.002, 0.998)
  const high = strip.sample(vec2((x - time * PACE.x) / W, v)).x
  const mid = strip.sample(vec2((x - time * PACE.y) / W, v)).y
  const low = strip.sample(vec2((x - time * PACE.z) / W, v)).z
  const crisp = 0.055 / scale
  const rim = 0.5 - 0.3 * wet
  const cloud = smoothstep(rim - crisp, rim + crisp, max(max(high, mid), low))
  // Clouds near the sun catch its light.
  const lit = min(glow * 1.3 + blaze * 0.5, 1)
  r = mix(r, mix(mix(tint(0.36, 0.42, 0.34, 0.07), tint(0.52, 0.41, 0.46, 0.09), lower), 1, lit), cloud)
  g = mix(g, mix(mix(tint(0.27, 0.42, 0.21, 0.1), tint(0.34, 0.41, 0.24, 0.13), lower), tint(0.8, 0.8, 0.62, 0.3), lit), cloud)
  b = mix(b, mix(mix(tint(0.34, 0.41, 0.28, 0.17), tint(0.31, 0.41, 0.23, 0.2), lower), tint(0.5, 0.6, 0.26, 0.2), lit), cloud)

  // Far hills in washed ink, dark along the crest and fading down into mist.
  const hill = (1 - above) * (1 - 0.8 * smoothstep(crest, crest + 150, y)) * 0.9
  r = mix(r, tint(0.14, 0.08, 0.1, 0.008) + glow * 0.2, hill)
  g = mix(g, tint(0.12, 0.18, 0.06, 0.02) + glow * 0.08, hill)
  b = mix(b, tint(0.18, 0.26, 0.11, 0.05), hill)

  // The mountain is the still painting, cut along its ridge and lit by the hour.
  const at = (clamp(x, 0, W) / W) * 255
  const from = floor(at)
  const line = mix(ridge.at(from), ridge.at(from + 1), fract(at))
  const land = clamp(((y - line) * scale * 0.8) / p.px + 0.5, 0, 1)
  const c = scene.sample(vec2(p.uv.x, 0.5 - ((max(y, line + 2) - H / 2) * scale) / size.y))
  // In the morning the side facing the sun glows and the far side falls into shadow. By evening the sun is
  // behind the mountain, which darkens to a silhouette.
  const facing = clamp((1890 - x) / 300, -1, 1) * max(reach, 0) * slanting
  const light = tint(1.1, 1, 0.42, 0.2) * (1 + 0.36 * facing) + glow * tint(0.25, 0.1, 0, 0)
  r = mix(r, min(c.r * light * tint(1.1, 1, 1.1, 0.9), 0.8), land)
  g = mix(g, min(c.g * light * tint(1.05, 1, 0.8, 1.2), 0.76), land)
  b = mix(b, min(c.b * light * tint(0.95, 1, 0.9, 1.9), 0.6), land)

  // A shower greys and darkens everything, then comes the rain itself.
  const grey = (r * 0.3 + g * 0.6 + b * 0.1) * 0.62
  r = mix(r, mix(r * 0.62, grey * 0.9, 0.45), wet)
  g = mix(g, mix(g * 0.62, grey, 0.45), wet)
  b = mix(b, mix(b * 0.66, grey * 1.2, 0.45), wet)
  const drops = min(rain(x, y, 17, 820, 3, scale) + rain(x + 400, y, 29, 1050, 71, scale) * 1.3, 1) * wet * tint(0.34, 0.34, 0.3, 0.2)
  return vec4(mix(r, 0.6, drops), mix(g, 0.66, drops), mix(b, 0.7, drops), 1)
})

export default shader({ fps: 30, passes: [strip, sky] })
