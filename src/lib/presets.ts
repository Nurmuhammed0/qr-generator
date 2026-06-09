export interface Preset {
  name: string
  label: string
  dark: string
  light: string
  accent: string
}

export const PRESETS: Preset[] = [
  { name: 'classic',  label: 'Классик',      dark: '#000000', light: '#ffffff', accent: '#333' },
  { name: 'ocean',    label: 'Океан',        dark: '#0c447c', light: '#e6f1fb', accent: '#378add' },
  { name: 'sunset',   label: 'Күн батышы',   dark: '#993c1d', light: '#faece7', accent: '#d85a30' },
  { name: 'forest',   label: 'Токой',        dark: '#3b6d11', light: '#eaf3de', accent: '#639922' },
  { name: 'candy',    label: 'Кант',         dark: '#993556', light: '#fbeaf0', accent: '#d4537e' },
  { name: 'night',    label: 'Түн',          dark: '#3c3489', light: '#eeedfe', accent: '#7f77dd' },
  { name: 'gold',     label: 'Алтын',        dark: '#633806', light: '#faeeda', accent: '#ba7517' },
  { name: 'mono',     label: 'Монохром',     dark: '#2c2c2a', light: '#f1efe8', accent: '#888780' },
]
