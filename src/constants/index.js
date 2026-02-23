export const AREAS = [
  { id: 'teens',    label: 'Teens',    max: 2, emoji: '🎯' },
  { id: 'juniores', label: 'Juniores', max: 3, emoji: '⭐' },
  { id: 'maternal', label: 'Maternal', max: 3, emoji: '🌸' },
  { id: 'bercario', label: 'Berçário', max: 4, emoji: '🍼' },
  { id: 'volante',  label: 'Volante',  max: 3, emoji: '🔄' },
]

export const TOTAL_VAGAS = AREAS.reduce((sum, a) => sum + a.max, 0)

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

export const HEADER_PALETTES = [
  { bg: '#1a1a2e', accent: '#e94560' },
  { bg: '#0f3460', accent: '#00b4d8' },
  { bg: '#533483', accent: '#e8c547' },
  { bg: '#1b4332', accent: '#74c69d' },
  { bg: '#03045e', accent: '#f77f00' },
  { bg: '#6b2737', accent: '#f4a261' },
  { bg: '#2d3a2e', accent: '#a8dadc' },
  { bg: '#3d0066', accent: '#ff6b6b' },
  { bg: '#1c3144', accent: '#f7b731' },
  { bg: '#4a0e2e', accent: '#81ecec' },
  { bg: '#0a2342', accent: '#e76f51' },
  { bg: '#003049', accent: '#fcbf49' },
]

export const TOAST_DURATION = 3200
