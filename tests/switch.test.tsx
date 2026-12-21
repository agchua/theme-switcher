import { expect, test } from 'claude-code/testing'

test('the panel has a button per theme and a press switches to it', async ($, on) => {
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
  const ui = await $.ui.mount({ plugin: 'theme-switcher', component: 'Pane', requestId: 'themes', surface: 'desktop', props: {} as never })
  expect(await ui.findAll({ type: 'Button' })).toHaveLength(6)

  await ui.press({ key: 'red-fuji' })
  expect(saved).toEqual(['red-fuji'])
  expect(scenes).toEqual(['red-fuji'])
  expect((await ui.find({ key: 'red-fuji' }))?.text).toContain('(on)')
  await ui.unmount()
})

test('Default takes the picture off and is remembered', async ($, on) => {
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
  const ui = await $.ui.mount({ plugin: 'theme-switcher', component: 'Pane', requestId: 'themes', surface: 'desktop', props: {} as never })
  await ui.press({ key: 'default' })
  expect(saved).toEqual(['default'])
  expect(cleared).toBe(1)
  expect((await ui.find({ key: 'default' }))?.text).toContain('(on)')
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
