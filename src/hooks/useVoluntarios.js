import { countVoluntarioNoMes } from '../utils/schedule'
import { readVoluntariosFromFile } from '../utils/xlsx'
import { useLocalStorage } from './useLocalStorage'
import { useState } from 'react'

/**
 * Manages the volunteer list, file upload, and search/filtering logic.
 * The volunteer list is persisted so it survives page refreshes.
 */
export function useVoluntarios(schedule) {
  const [voluntarios, setVoluntarios] = useLocalStorage('kids-escala:voluntarios', [])
  const [search,      setSearch]      = useState('')

  /**
   * Loads volunteer names from an uploaded Excel file.
   * Returns an object with { count } on success, or throws on error.
   */
  async function loadFromFile(file) {
    const names = await readVoluntariosFromFile(file)
    setVoluntarios(names)
    return { count: names.length }
  }

  // Volunteers who still have capacity (< 2 sessions this month)
  const available = voluntarios.filter(v => {
    const matchesSearch = v.toLowerCase().includes(search.toLowerCase())
    const underLimit    = countVoluntarioNoMes(v, schedule) < 2
    return matchesSearch && underLimit
  })

  // Volunteers already at their monthly limit
  const esgotados = voluntarios.filter(v => {
    const matchesSearch = v.toLowerCase().includes(search.toLowerCase())
    const atLimit       = countVoluntarioNoMes(v, schedule) >= 2
    return matchesSearch && atLimit
  })

  return {
    voluntarios,
    setVoluntarios,
    available,
    esgotados,
    search,
    setSearch,
    loadFromFile,
  }
}
