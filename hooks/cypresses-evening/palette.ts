import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

// The evening version: deep teal panels, the moon's yellow for what matters, cypress green for your own messages.
const made = makeColors({
  label: 'Cypresses at Evening',
  only: 'dark',
  dark: {
    roles: { accent: '#d2ad45', danger: '#cf6a4c', success: '#6fa35c', warning: '#d98f3e', pro: '#8f97c9' },
    gray: {
      anchors: {
        'surface-0': '#0b1b20',
        'surface-1': '#0f242a',
        'surface-2': '#153038',
        'surface-3': '#1b3b44',
        'text-primary': '#f2ecd8',
        'text-secondary': '#e2e3d6',
        'text-muted': '#d3dcd6',
      },
    },
  },
})

export const colors: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, 'bg-user-message': '#23401f', 'text-user-message': '#f5efdf' } },
}

export const problems: string[] = made.problems
