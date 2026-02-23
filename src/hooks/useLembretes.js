import { useLocalStorage } from './useLocalStorage'

/**
 * Manages reminders for the exported HTML footer.
 * Each raw entry: { id, titulo, data }
 *
 * When adding, if a lembrete with the same title (case-insensitive) already exists,
 * a new date entry is appended to that group instead of creating a duplicate card.
 *
 * Exposed `grupos` is an array of { titulo, datas: [{id, data}] } — one per unique title,
 * sorted by earliest date. Each group becomes one column in the export.
 */
export function useLembretes() {
  const [lembretes, setLembretes] = useLocalStorage('kids-escala:lembretes', [])

  function normalizeTitulo(t) {
    return t.trim().toLowerCase()
  }

  function addLembrete(titulo, data) {
    const norm = normalizeTitulo(titulo)
    const exists = lembretes.some(l => normalizeTitulo(l.titulo) === norm)

    if (exists) {
      // Same title → add a new date entry under the canonical title
      const canonical = lembretes.find(l => normalizeTitulo(l.titulo) === norm)?.titulo ?? titulo.trim()
      const id = Date.now().toString()
      setLembretes(prev => [...prev, { id, titulo: canonical, data }])
    } else {
      const id = Date.now().toString()
      setLembretes(prev => [...prev, { id, titulo: titulo.trim(), data }])
    }
  }

  function removeLembrete(id) {
    setLembretes(prev => prev.filter(l => l.id !== id))
  }

  function updateLembrete(id, titulo, data) {
    setLembretes(prev =>
      prev.map(l => l.id === id ? { ...l, titulo: titulo.trim(), data } : l)
    )
  }

  /**
   * Groups raw entries by title. Each group:
   * { titulo: string, datas: Array<{ id, data }> }
   * Groups sorted by their earliest date; entries within group sorted by date.
   */
  function buildGrupos(list) {
    const map = new Map()

    list.forEach(l => {
      const norm = normalizeTitulo(l.titulo)
      if (!map.has(norm)) {
        map.set(norm, { titulo: l.titulo, datas: [] })
      }
      map.get(norm).datas.push({ id: l.id, data: l.data })
    })

    // Sort dates within each group
    map.forEach(g => {
      g.datas.sort((a, b) => {
        if (!a.data && !b.data) return 0
        if (!a.data) return 1
        if (!b.data) return -1
        return a.data.localeCompare(b.data)
      })
    })

    // Sort groups by earliest date
    return Array.from(map.values()).sort((a, b) => {
      const da = a.datas.find(d => d.data)?.data
      const db = b.datas.find(d => d.data)?.data
      if (!da && !db) return 0
      if (!da) return 1
      if (!db) return -1
      return da.localeCompare(db)
    })
  }

  // Flat sorted list for backwards compatibility (sidebar list view)
  const sorted = [...lembretes].sort((a, b) => {
    if (!a.data && !b.data) return 0
    if (!a.data) return 1
    if (!b.data) return -1
    return a.data.localeCompare(b.data)
  })

  const grupos = buildGrupos(lembretes)

  return { lembretes: sorted, grupos, addLembrete, removeLembrete, updateLembrete }
}
