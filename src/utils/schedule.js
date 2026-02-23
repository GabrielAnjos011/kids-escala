import { AREAS, TOTAL_VAGAS, HEADER_PALETTES } from '../constants'

/**
 * Returns the color palette for a given year/month combination.
 * Changes every month deterministically.
 */
export function getPalette(year, month) {
  const idx = (year * 12 + month) % HEADER_PALETTES.length
  return HEADER_PALETTES[idx]
}

/**
 * Formats a Date as "DD/MM"
 */
export function formatDate(date) {
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

/**
 * Returns all Fridays and Sundays within a given month.
 */
export function getDiasDoMes(year, month) {
  const sextas = []
  const domingos = []
  const cursor = new Date(year, month, 1)

  while (cursor.getMonth() === month) {
    const dow = cursor.getDay()
    if (dow === 5) sextas.push(new Date(cursor))
    if (dow === 0) domingos.push(new Date(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }

  return { sextas, domingos }
}

/**
 * Builds the full list of tabs (sessions) for the month,
 * including Fridays, Sunday morning/night, and custom events.
 */
export function buildTabs(year, month, eventos) {
  const { sextas, domingos } = getDiasDoMes(year, month)
  const tabs = []

  sextas.forEach(d =>
    tabs.push({
      key: `sex-${formatDate(d)}`,
      label: `Sexta ${formatDate(d)}`,
      date: new Date(d),
      type: 'sexta',
    })
  )

  domingos.forEach(d => {
    tabs.push({
      key: `dom-m-${formatDate(d)}`,
      label: `Dom ${formatDate(d)} 🌅 Manhã`,
      date: new Date(d),
      type: 'domingo',
    })
    tabs.push({
      key: `dom-n-${formatDate(d)}`,
      label: `Dom ${formatDate(d)} 🌙 Noite`,
      date: new Date(d),
      type: 'domingo',
    })
  })

  eventos.forEach(ev => {
    const evDate = new Date(ev.date + 'T12:00:00')
    tabs.push({
      key: `ev-${ev.id}`,
      label: `📅 ${ev.label} ${formatDate(evDate)}`,
      date: evDate,
      type: 'evento',
      eventoId: ev.id,
    })
  })

  tabs.sort((a, b) => a.date - b.date)
  return tabs
}

/**
 * Returns an empty slots object (one array per area).
 */
export function initSlots() {
  return Object.fromEntries(AREAS.map(a => [a.id, []]))
}

/**
 * Counts how many sessions a volunteer appears in across the entire month schedule.
 */
export function countVoluntarioNoMes(nome, schedule) {
  let count = 0
  Object.values(schedule).forEach(slots => {
    AREAS.forEach(a => {
      if ((slots[a.id] || []).includes(nome)) count++
    })
  })
  return count
}

/**
 * Checks whether a volunteer is already assigned to a DIFFERENT area
 * in the same session (tab).
 */
export function voluntarioJaNaTab(nome, tabKey, areaId, schedule) {
  const slots = schedule[tabKey]
  if (!slots) return false
  return AREAS.some(a => a.id !== areaId && (slots[a.id] || []).includes(nome))
}

/**
 * Returns the fill status of a tab session:
 * - "vazio"    → no one assigned
 * - "parcial"  → partially filled
 * - "completo" → all slots filled
 */
export function getTabStatus(tabKey, schedule) {
  const slots = schedule[tabKey]
  if (!slots) return 'vazio'

  let filled = 0
  AREAS.forEach(a => { filled += (slots[a.id] || []).length })

  if (filled === 0) return 'vazio'
  if (filled === TOTAL_VAGAS) return 'completo'
  return 'parcial'
}

/**
 * Validates whether dropping a volunteer into a given area/tab is allowed.
 * Returns null if valid, or an error message string if blocked.
 *
 * @param {object} params
 * @param {string} params.nome       - Volunteer name
 * @param {string} params.tabKey     - Current tab key
 * @param {string} params.areaId     - Target area id
 * @param {object} params.schedule   - Full schedule state
 * @param {number} params.areaLimit  - Effective limit for this area (may differ from default)
 */
export function validateDrop({ nome, tabKey, areaId, schedule, areaLimit }) {
  const slots     = schedule[tabKey] || initSlots()
  const area      = AREAS.find(a => a.id === areaId)
  const firstName = nome.split(' ')[0]
  const limit     = areaLimit ?? area.max

  if ((slots[areaId] || []).includes(nome)) {
    return `${firstName} já está em ${area.label} nesta sessão`
  }

  if ((slots[areaId] || []).length >= limit) {
    return `${area.label} já está com o limite de ${limit} pessoas`
  }

  if (voluntarioJaNaTab(nome, tabKey, areaId, schedule)) {
    const outra = AREAS.find(a => a.id !== areaId && (slots[a.id] || []).includes(nome))
    return `🚫 ${firstName} já está em ${outra?.label || 'outra área'} nesta sessão!`
  }

  const totalMes = countVoluntarioNoMes(nome, schedule)
  if (totalMes >= 2) {
    return `⚠️ ${firstName} já foi escalado 2x neste mês!`
  }

  return null
}

/**
 * Groups tabs into weeks. Each week is { key, label, tabs[] }.
 */
export function buildWeeks(tabs) {
  const map = new Map()

  tabs.forEach(tab => {
    // Find Monday of this tab's week (no external helper needed)
    const monday = new Date(tab.date)
    const dow    = monday.getDay() || 7   // treat Sunday (0) as 7
    monday.setDate(monday.getDate() - (dow - 1))
    monday.setHours(0, 0, 0, 0)

    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)

    const key = monday.toISOString().slice(0, 10)   // "YYYY-MM-DD"

    if (!map.has(key)) {
      const fmt = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
      map.set(key, {
        key,
        label: `Semana ${fmt(monday)} – ${fmt(sunday)}`,
        tabs:  [],
      })
    }

    map.get(key).tabs.push(tab)
  })

  return Array.from(map.values())
}

/**
 * Returns true if a date is strictly before today (day granularity).
 */
export function isPast(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d < today
}

/**
 * Given a list of tabs, returns the key of the "best" tab to show:
 * - The tab whose date is today, or
 * - The next upcoming tab, or
 * - The last tab if all are in the past.
 */
export function getBestTab(tabs) {
  if (tabs.length === 0) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Find first tab that is today or future
  const upcoming = tabs.find(t => {
    const d = new Date(t.date)
    d.setHours(0, 0, 0, 0)
    return d >= today
  })
  return upcoming ? upcoming.key : tabs[tabs.length - 1].key
}
