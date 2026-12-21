import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

// One dark look. Cold blues everywhere; the hull's rust and the sails' ochre only where they mean something.
const made = makeColors({
  label: 'Faceted sea',
  only: 'dark',
  dark: {
    roles: { accent: '#4f93c4', danger: '#c65f30', success: '#5f9e86', warning: '#c8973f', pro: '#9a86ad' },
    gray: {
      anchors: {
        'surface-0': '#081320',
        'surface-1': '#0c1b2c',
        'surface-2': '#112439',
        'surface-3': '#152a42',
        'text-primary': '#ece7d8',
        'text-secondary': '#d0dad9',
        'text-muted': '#b4c3c7',
      },
    },
  },
})

// The person's own messages sit on the ship's blue sail, with sailcloth words.
export const colors: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, 'bg-user-message': '#16385a', 'text-user-message': '#f5efdf' } },
}

export const problems: string[] = made.problems
