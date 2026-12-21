import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

// One dark look in the print's own inks: indigo everywhere; vermilion, pine and ochre only where they mean something.
const made = makeColors({
  label: 'Red Fuji',
  only: 'dark',
  dark: {
    roles: { accent: '#5596c8', danger: '#d0583a', success: '#5f9e7a', warning: '#c8973f', pro: '#9a86ad' },
    gray: {
      anchors: {
        'surface-0': '#0a1226',
        'surface-1': '#0e1932',
        'surface-2': '#14213f',
        'surface-3': '#19284a',
        'text-primary': '#ece7d8',
        'text-secondary': '#dcdee1',
        'text-muted': '#c9d0da',
      },
    },
  },
})

// The person's own messages sit on the mountain's red, with paper-colored words.
export const colors: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, 'bg-user-message': '#5e2015', 'text-user-message': '#f5efdf' } },
}

export const problems: string[] = made.problems
