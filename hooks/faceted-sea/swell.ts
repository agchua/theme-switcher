// Bends the still painting so the sea swells and the ship rides it.
// Positions are in the painting's own units: 1920 across, 1446 down, y pointing down.
import { cos, max, min, mix, picture, scene, shader, sin, size, smoothstep, time, vec2, vec4 } from 'claude-code/shader'

const W = 1920
const H = 1446
const TURN = 6.2831853

// Four waves at 7, 10, 13 and 20 seconds, so the pattern takes minutes to come round.
// Water moves in small circles: `dip` is how far down it goes, `push` how far along.
const phase = (x: number, y: number, seconds: number, length: number, lean: number) =>
  TURN * (time / seconds + (x + y * lean) / length)

const dip = (x: number, y: number) =>
  sin(phase(x, y, 7, 620, -0.5)) * 3.5 +
  sin(phase(x, y, 10, 940, 0.35) + 1.9) * 5 +
  sin(phase(x, y, 13, 1500, -0.2) + 4.1) * 6

const push = (x: number, y: number) =>
  cos(phase(x, y, 7, 620, -0.5)) * 4 +
  cos(phase(x, y, 10, 940, 0.35) + 1.9) * 6 +
  cos(phase(x, y, 20, 1900, 0.2) + 0.7) * 8

// The ship floats on the swell under its stern and bow: their mean raises it, their difference tips it.
const STERN = 600
const BOW = 1040
const KEEL = 950
const atStern = dip(STERN, KEEL)
const atBow = dip(BOW, KEEL)
const heave = (atStern + atBow) * 0.65
const pitch = ((atBow - atStern) / (BOW - STERN)) * 0.8
const drift = sin((TURN * time) / 20) * 16 + sin((TURN * time) / 13 + 2) * 7

// How far outside the ship a point is: 0 or less is on board.
const outside = (x: number, y: number) =>
  max(
    max(max(0.634 * x - 0.773 * y - 56, 0.997 * x - 0.083 * y - 991), max(0.34 * x + 0.94 * y - 1166, 0.032 * x + 0.999 * y - 1000)),
    max(max(-0.955 * x + 0.296 * y + 261, -0.985 * x + 0.173 * y + 381), -0.502 * x - 0.865 * y + 712),
  )

const swell = picture(p => {
  const scale = max(size.x / W, size.y / H)
  const x = (p.point.x - size.x / 2) / scale + W / 2
  const y = H / 2 - (p.point.y - size.y / 2) / scale

  // Cliffs stand still; the sea moves more the nearer it is.
  const horizon = mix(800, 620, smoothstep(350, 1150, x))
  const sea = smoothstep(horizon, horizon + 420, y)
  const down = dip(x, y)
  const seaX = x - push(x, y) * sea
  const seaY = y - down * sea * 1.6

  // Where this point was on board before the ship moved.
  const fromX = x - 820 - drift
  const fromY = y - KEEL - heave
  const shipX = fromX + fromY * pitch + 820
  const shipY = fromY - fromX * pitch + KEEL
  const aboard = 1 - smoothstep(0, 170, outside(shipX, shipY))

  // Nothing bends at the window's edge, so the picture never pulls away from it.
  const edge = smoothstep(0, 70, min(min(p.point.x, size.x - p.point.x), min(p.point.y, size.y - p.point.y)))
  const fromSceneX = mix(x, mix(seaX, shipX, aboard), edge)
  const fromSceneY = mix(y, mix(seaY, shipY, aboard), edge)

  const c = scene.sample(vec2(((fromSceneX - W / 2) * scale) / size.x + 0.5, ((H / 2 - fromSceneY) * scale) / size.y + 0.5))
  // Crests catch a little light, troughs lose a little.
  const light = 1 - (down / 14.5) * 0.11 * sea * (1 - aboard)
  return vec4(c.r * light, c.g * light, c.b * light, 1)
})

export default shader({ fps: 30, passes: [swell] })
