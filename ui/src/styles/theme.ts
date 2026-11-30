export const theme = {
  colors: {
    background: '#FAF8F4',
    text: '#1B1B1F',
    accent: '#2342B8',
  },
  fonts: {
    body: 'Inter, system-ui, sans-serif',
  },
} as const

export type Theme = typeof theme
