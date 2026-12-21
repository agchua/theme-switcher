import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

// The bright version: the same deep panels, a little thicker, with the sky's turquoise for what matters and the hills' blue for your own messages.
const made = makeColors({
  label: 'Cypresses by Day',
  only: 'dark',
  dark: {
    roles: { accent: '#4fb3aa', danger: '#d3714f', success: '#7bab55', warning: '#d9a83e', pro: '#8f9ad6' },
    gray: {
      anchors: {
        'surface-0': '#0b1b20',
        'surface-1': '#0f242a',
        'surface-2': '#153038',
        'surface-3': '#1b3b44',
        'text-primary': '#f6f0dc',
        'text-secondary': '#ebebde',
        'text-muted': '#e2e8e2',
      },
    },
  },
})

export const colors: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, 'bg-user-message': '#1f4a6b', 'text-user-message': '#f6f0dc' } },
}

export const problems: string[] = made.problems
