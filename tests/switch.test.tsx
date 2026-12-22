import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'theme-switcher',
  component: 'AbovePrompt',
  requestId: 'band',
  surface: 'desktop',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false } as never,
} as const

// The picker shows only once /themes has opened it: seed that, and a saved pick of Snow.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const opened = (on: any) => {
  const held: Record<string, { value: unknown; version: number }> = {
    isOpen: { value: true, version: 1 },
    choice: { value: 'evening-snow', version: 1 },
  }
  on('state.get', (_$: unknown, e: { key: string }) => ({ value: held[e.key] }))
  on('state.set', (_$: unknown, e: { key: string; value: unknown }) => {
    const version = (held[e.key]?.version ?? 0) + 1
    held[e.key] = { value: e.value, version }
    return { value: { isSet: true, version } }
  })
}

test('the picker row is hidden until /themes opens it', async $ => {
  const ui = await $.ui.mount(BAND)
  expect(await ui.findAll({ type: 'Button' })).toHaveLength(0)
  await ui.unmount()
})

test('the picker row has a button per theme and a press switches to it', async ($, on) => {
  opened(on)
  const saved: unknown[] = []
  on('store.set', (_$, e) => {
    saved.push(e.value)
    return { value: { isSet: true, version: 1 } }
  })
  const scenes: unknown[] = []
  on('theme.set', (_$, e) => {
    scenes.push(e.backdrop?.scene)
    return { value: { isDrawn: true as const, requestId: 'test' } }
  })
  const ui = await $.ui.mount(BAND)
  // five themes, Off, close
  expect(await ui.findAll({ type: 'Button' })).toHaveLength(7)

  await ui.press({ key: 'red-fuji' })
  expect(saved).toEqual(['red-fuji'])
  expect(scenes).toEqual(['red-fuji'])
  await ui.unmount()
})

test('Off takes the picture off and is remembered', async ($, on) => {
  opened(on)
  const saved: unknown[] = []
  let cleared = 0
  on('store.set', (_$, e) => {
    saved.push(e.value)
    return { value: { isSet: true, version: 1 } }
  })
  on('theme.clear', () => {
    cleared++
    return { value: { isCleared: true } as never }
  })
  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'default' })
  expect(saved).toEqual(['default'])
  expect(cleared).toBe(1)
  await ui.unmount()
})

test('every scene is drawn behind the conversation', async $ => {
  for (const scene of ['evening-snow', 'cypresses-evening', 'cypresses-day', 'red-fuji', 'faceted-sea']) {
    const ui = await $.ui.mount({
      plugin: 'theme-switcher',
      component: 'Backdrop',
      requestId: 'backdrop',
      surface: 'desktop',
      props: { scene, plugin: 'theme-switcher', glass: { blur: 0, opacity: 0.4 } },
    })
    expect(await ui.find({ type: 'Shader' })).toBeDefined()
    await ui.unmount()
  }
})

test('the phone gets the still painting', async $ => {
  const ui = await $.ui.mount({
    plugin: 'theme-switcher',
    component: 'Backdrop',
    requestId: 'backdrop',
    surface: 'mobile',
    props: { scene: 'red-fuji', plugin: 'theme-switcher', glass: { blur: 0, opacity: 0.4 } },
  })
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  expect(await ui.find({ type: 'Shader' })).toBeUndefined()
  await ui.unmount()
})
