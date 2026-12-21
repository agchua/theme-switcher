import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

// One dark look in the print's own inks: evening blue everywhere, the bark's orange for what matters, the lake's blue for your own messages.
const made = makeColors({
  label: 'Evening Snow',
  only: 'dark',
  dark: {
    roles: { accent: '#d08a5a', danger: '#d4604a', success: '#6f9f86', warning: '#cfa24c', pro: '#8f9cc9' },
    gray: {
      anchors: {
        'surface-0': '#0c1422',
        'surface-1': '#111b2c',
        'surface-2': '#172338',
        'surface-3': '#1e2c45',
        'text-primary': '#f0ecdf',
        'text-secondary': '#e0e2e4',
        'text-muted': '#d0d8e2',
      },
    },
  },
})

export const colors: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, 'bg-user-message': '#173f6b', 'text-user-message': '#f5f0e2' } },
}

export const problems: string[] = made.problems
