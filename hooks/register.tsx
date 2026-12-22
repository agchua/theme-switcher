import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import * as dayPalette from './cypresses-day/palette'
import { SCENE as dayScene } from './cypresses-day/scene'
import * as eveningPalette from './cypresses-evening/palette'
import { SCENE as eveningScene } from './cypresses-evening/scene'
import * as snowPalette from './evening-snow/palette'
import { SCENE as snowScene } from './evening-snow/scene'
import * as seaPalette from './faceted-sea/palette'
import { SCENE as seaScene } from './faceted-sea/scene'
import * as fujiPalette from './red-fuji/palette'
import { SCENE as fujiScene } from './red-fuji/scene'

type Id = 'evening-snow' | 'cypresses-evening' | 'cypresses-day' | 'red-fuji' | 'faceted-sea'

// Each theme's colors and how thin its glass panels are; thin and unblurred, or the picture reads as one flat color.
// `short` is the label in the picker row above the prompt.
const THEMES: { id: Id; name: string; short: string; look: ThemeSetArgs }[] = [
  { id: 'evening-snow', name: 'Evening snow', short: 'Snow', look: { colors: snowPalette.colors, backdrop: { scene: 'evening-snow', glass: { blur: 0, opacity: 0.48 } } } },
  { id: 'cypresses-evening', name: 'Cypresses at evening', short: 'Dusk', look: { colors: eveningPalette.colors, backdrop: { scene: 'cypresses-evening', glass: { blur: 0, opacity: 0.42 } } } },
  { id: 'cypresses-day', name: 'Cypresses by day', short: 'Day', look: { colors: dayPalette.colors, backdrop: { scene: 'cypresses-day', glass: { blur: 0, opacity: 0.52 } } } },
  { id: 'red-fuji', name: 'Red Fuji', short: 'Fuji', look: { colors: fujiPalette.colors, backdrop: { scene: 'red-fuji', glass: { blur: 0, opacity: 0.32 } } } },
  { id: 'faceted-sea', name: 'The ship', short: 'Ship', look: { colors: seaPalette.colors, backdrop: { scene: 'faceted-sea', glass: { blur: 0, opacity: 0.15 } } } },
]
const choice = atom({ plugin: 'theme-switcher', key: 'choice' } as const, 'evening-snow')
const isOpen = atom({ plugin: 'theme-switcher', key: 'isOpen' } as const, false)

const DEFAULT = 'default'
const pick = (id: unknown) => THEMES.find(t => t.id === id) ?? THEMES[0]!

// Put the saved pick on: a theme, or Claude's own look for Default. `when` names the step in the log line.
async function apply($: EngineInterface, when: string) {
  const stored = await $.store.get('theme')
  if (stored === DEFAULT) {
    await update($, choice, () => DEFAULT)
    await $.theme.clear()
    $.ui.log(`theme-switcher ${when}: saved pick is Default, background cleared`, { to: 'debug' })
    return undefined
  }
  const theme = pick(stored)
  await update($, choice, () => theme.id)
  const set = await $.theme.set(theme.look)
  return { theme, stored, set }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'themes', description: 'Show or hide the theme picker above the prompt' })
    const put = await apply($, 'start')
    if (put !== undefined) {
      $.ui.log(`theme-switcher start: saved=${String(put.stored)} applied=${put.theme.id} drawn=${put.set.isDrawn}${put.set.isDrawn ? '' : ` (${put.set.reason})`}`, { to: 'debug' })
    }
    return next(e)
  })

  // The app joins the session after it starts. Apply the pick again then, so it wins over any other theme set at the start.
  // ponytail: logs to the transcript on every app attach while we diagnose the blank-at-idle bug; switch to { to: 'debug' } once fixed.
  on('session.attach', async ($, e, next) => {
    const joined = await next(e)
    if (e.surface !== 'desktop') {
      $.ui.log(`theme-switcher attach: surface=${e.surface}, skipped (desktop only)`, { to: 'debug' })
      return joined
    }
    const put = await apply($, 'attach')
    if (put === undefined) {
      $.ui.log('theme-switcher attach: saved pick is Default, so no background')
    } else {
      $.ui.log(`theme-switcher attach: saved=${String(put.stored)} applied=${put.theme.id} drawn=${put.set.isDrawn}${put.set.isDrawn ? '' : ` (${put.set.reason})`}`)
      if (!put.set.isDrawn) {
        $.ui.toast(`${put.theme.name} isn't showing: ${put.set.reason}`)
      }
    }
    return joined
  })

  on('command.run', { command: 'themes' }, async $ => {
    const open = !(await read($, isOpen))
    await update($, isOpen, () => open)
    return { text: open ? 'Theme picker shown above the prompt.' : 'Theme picker hidden.' }
  })

  // One compact row above the prompt: a button per theme, Default, and a close mark. /themes toggles it.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isOpen))) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const now = await read($, choice)
    const choose = async (id: string) => {
      await $.store.set('theme', id)
      await update($, choice, () => id)
      const t = THEMES.find(x => x.id === id)
      if (t === undefined) await $.theme.clear()
      else await $.theme.set(t.look)
    }

    return (
      <Box gap="sm" alignItems="center">
        <Text dimColor>Theme</Text>
        {THEMES.map(t => (
          <Button key={t.id} label={t.short} variant={t.id === now ? 'primary' : 'secondary'} onPress={() => choose(t.id)} />
        ))}
        <Button key={DEFAULT} label="Off" variant={now === DEFAULT ? 'primary' : 'secondary'} onPress={() => choose(DEFAULT)} />
        <Button key="close" label="×" variant="secondary" onPress={() => update($, isOpen, () => false)} />
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)

    // The phone app draws no Shader, so it gets the still painting; the desktop app gets it moving.
    switch (e.props.scene) {
      case 'evening-snow': {
        const still = <Svg source={snowScene} alt="Three travellers with straw hats walking through a snowy village by a blue lake in the evening, after Hiroshige" />
        return e.surface === 'mobile' ? still : <Shader module="./evening-snow/snow.ts">{still}</Shader>
      }
      case 'cypresses-evening': {
        const still = <Svg source={eveningScene} alt="Cypresses under a swirling evening sky, after Van Gogh" />
        return e.surface === 'mobile' ? still : <Shader module="./cypresses-evening/wind.ts">{still}</Shader>
      }
      case 'cypresses-day': {
        const still = <Svg source={dayScene} alt="Cypresses under a bright swirling sky with a crescent moon, after Van Gogh" />
        return e.surface === 'mobile' ? still : <Shader module="./cypresses-day/wind.ts">{still}</Shader>
      }
      case 'red-fuji': {
        const still = <Svg source={fujiScene} alt="Mount Fuji, red under a sky of drifting clouds, after Hokusai" />
        return e.surface === 'mobile' ? still : <Shader module="./red-fuji/sky.ts">{still}</Shader>
      }
      case 'faceted-sea': {
        const still = <Svg source={seaScene} alt="A rust-hulled ship with pale sails on a dark, cubist sea" />
        return e.surface === 'mobile' ? still : <Shader module="./faceted-sea/swell.ts">{still}</Shader>
      }
      default:
        return next(e)
    }
  })
}
