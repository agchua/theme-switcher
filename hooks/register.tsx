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
const THEMES: { id: Id; name: string; look: ThemeSetArgs }[] = [
  { id: 'evening-snow', name: 'Evening snow', look: { colors: snowPalette.colors, backdrop: { scene: 'evening-snow', glass: { blur: 0, opacity: 0.48 } } } },
  { id: 'cypresses-evening', name: 'Cypresses at evening', look: { colors: eveningPalette.colors, backdrop: { scene: 'cypresses-evening', glass: { blur: 0, opacity: 0.42 } } } },
  { id: 'cypresses-day', name: 'Cypresses by day', look: { colors: dayPalette.colors, backdrop: { scene: 'cypresses-day', glass: { blur: 0, opacity: 0.52 } } } },
  { id: 'red-fuji', name: 'Red Fuji', look: { colors: fujiPalette.colors, backdrop: { scene: 'red-fuji', glass: { blur: 0, opacity: 0.32 } } } },
  { id: 'faceted-sea', name: 'The ship', look: { colors: seaPalette.colors, backdrop: { scene: 'faceted-sea', glass: { blur: 0, opacity: 0.15 } } } },
]
const PANE = 'themes'
const choice = atom({ plugin: 'theme-switcher', key: 'choice' } as const, 'evening-snow')

const DEFAULT = 'default'
const pick = (id: unknown) => THEMES.find(t => t.id === id) ?? THEMES[0]!

// Put the saved pick on: a theme, or Claude's own look for Default.
async function apply($: EngineInterface) {
  const stored = await $.store.get('theme')
  if (stored === DEFAULT) {
    await update($, choice, () => DEFAULT)
    await $.theme.clear()
    return undefined
  }
  const theme = pick(stored)
  await update($, choice, () => theme.id)
  return { theme, set: await $.theme.set(theme.look) }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'themes', description: 'Open the panel that switches the background' })
    await apply($)
    return next(e)
  })

  // The app joins the session after it starts. Apply the pick again then, so it wins over any other theme set at the start,
  // and open the panel, which can't open before the app is there. Close it with its own mark, reopen with /themes.
  on('session.attach', async ($, e, next) => {
    const joined = await next(e)
    if (e.surface === 'desktop') {
      const put = await apply($)
      void $.ui.open({ id: PANE, title: 'Themes' })
      if (put !== undefined && !put.set.isDrawn) {
        $.ui.toast(`${put.theme.name} isn't showing: ${put.set.reason}`)
      }
    }
    return joined
  })

  on('command.run', { command: 'themes' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Themes' })

    return { text: 'Themes panel opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const now = await read($, choice)

    return (
      <Box flexDirection="column" gap="sm">
        <Text dimColor>Pick a background. It changes at once and new sessions keep it.</Text>
        {THEMES.map(t => (
          <Button
            key={t.id}
            label={t.id === now ? `${t.name}  (on)` : t.name}
            variant={t.id === now ? 'primary' : 'secondary'}
            onPress={async () => {
              await $.store.set('theme', t.id)
              await update($, choice, () => t.id)
              await $.theme.set(t.look)
            }}
          />
        ))}
        <Button
          key={DEFAULT}
          label={now === DEFAULT ? 'Default (Claude\'s own look)  (on)' : 'Default (Claude\'s own look)'}
          variant={now === DEFAULT ? 'primary' : 'secondary'}
          onPress={async () => {
            await $.store.set('theme', DEFAULT)
            await update($, choice, () => DEFAULT)
            await $.theme.clear()
          }}
        />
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
