export const theme = {
  colors: {
    background: '#FAF8F4',
    text: '#1B1B1F',
    accent: '#2342B8',
    surface: '#FFFFFF',
    border: '#E2DFD8',
    textMuted: '#5F5E6B',
  },
  fonts: {
    body: 'Inter, system-ui, sans-serif',
  },
} as const

export type Theme = typeof theme
